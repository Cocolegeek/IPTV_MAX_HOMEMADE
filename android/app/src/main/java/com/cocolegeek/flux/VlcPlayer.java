package com.cocolegeek.flux;

import android.content.Context;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.util.SparseArray;
import androidx.annotation.OptIn;
import androidx.media3.common.C;
import androidx.media3.common.Format;
import androidx.media3.common.MediaItem;
import androidx.media3.common.MimeTypes;
import androidx.media3.common.PlaybackException;
import androidx.media3.common.PlaybackParameters;
import androidx.media3.common.Player;
import androidx.media3.common.SimpleBasePlayer;
import androidx.media3.common.TrackGroup;
import androidx.media3.common.TrackSelectionParameters;
import androidx.media3.common.Tracks;
import androidx.media3.common.util.UnstableApi;
import androidx.media3.ui.AspectRatioFrameLayout;
import com.google.common.collect.ImmutableList;
import com.google.common.util.concurrent.Futures;
import com.google.common.util.concurrent.ListenableFuture;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import org.videolan.libvlc.LibVLC;
import org.videolan.libvlc.Media;
import org.videolan.libvlc.MediaPlayer;
import org.videolan.libvlc.interfaces.IMedia;
import org.videolan.libvlc.util.VLCVideoLayout;

/**
 * Moteur VLC présenté comme un lecteur Media3 : {@link PlayerActivity} l'utilise à la place d'ExoPlayer, si bien que les deux
 * moteurs ont exactement la même interface (commandes, panneaux, épisodes, télécommande, gestes).
 */
@OptIn(markerClass = UnstableApi.class)
final class VlcPlayer extends SimpleBasePlayer {

    private static final class Entry {
        final MediaItem item;
        final Object uid = new Object();
        long lengthMs = C.TIME_UNSET;

        Entry(MediaItem item) {
            this.item = item;
        }
    }

    private final Handler handler = new Handler(Looper.getMainLooper());
    private final LibVLC libVlc;
    private final MediaPlayer mp;
    private final String agent;
    private final boolean live;
    private final boolean pauseAtEnd;
    private final List<Entry> items = new ArrayList<>();
    private int index;
    private Object loadedUid; // élément donné à VLC
    private int generation; // les évènements d'un média remplacé sont ignorés
    private boolean prepared, started, buffering, rebufferPending, atEnd, ended, released;
    private boolean playWhenReady;
    private int playWhenReadyReason = Player.PLAY_WHEN_READY_CHANGE_REASON_USER_REQUEST;
    private PlaybackException error;
    private long startMs; // position à atteindre au démarrage
    private long seekTarget = C.TIME_UNSET;
    private long seekAt;
    private long lastPosition;
    private PlaybackParameters parameters = PlaybackParameters.DEFAULT;
    private TrackSelectionParameters selection;
    private Tracks tracks = Tracks.EMPTY;
    private int resizeMode = AspectRatioFrameLayout.RESIZE_MODE_FIT;
    private boolean autoTransition, firstFrame;

    private final Runnable rebuffer = () -> {
        rebufferPending = false;
        buffering = true;
        invalidateState();
    };
    private final Runnable tracksLater = () -> {
        syncTracks();
        invalidateState();
    };

    VlcPlayer(Context context, VLCVideoLayout video, ArrayList<String> options, String agent, boolean live, boolean pauseAtEnd) {
        super(Looper.getMainLooper());
        this.agent = agent;
        this.live = live;
        this.pauseAtEnd = pauseAtEnd;
        selection = new TrackSelectionParameters.Builder(context).build();
        libVlc = new LibVLC(context, options);
        mp = new MediaPlayer(libVlc);
        // Avec la surface des sous-titres : sans elle, ils ne s'affichent pas quand le téléphone décode la vidéo lui-même.
        mp.attachViews(video, null, true, false);
    }

    /** Options de VLC : réseau, et sous-titres selon les réglages de l'application (taille, couleur, fond). */
    static ArrayList<String> options(boolean live, int bufferSec, String subSize, String subColor, String subBg, String subFont, boolean subBold, String subPos) {
        ArrayList<String> o = new ArrayList<>();
        o.add("--network-caching=" + (live ? 5000 : Math.min(bufferSec, 45) * 1000 / 3));
        o.add("--http-reconnect");
        o.add("--no-drop-late-frames");
        o.add("--no-skip-frames");
        o.add("--freetype-rel-fontsize=" + ("s".equals(subSize) ? 22 : "l".equals(subSize) ? 15 : "xl".equals(subSize) ? 12 : 19));
        o.add("--freetype-color=" + ("yellow".equals(subColor) ? 0xFFD60A : "cyan".equals(subColor) ? 0x4FD8FF : "green".equals(subColor) ? 0x5EE07A : 0xFFFFFF));
        // Police moderne : celle de VLC par défaut, sans option.
        if ("serif".equals(subFont)) o.add("--freetype-font=serif");
        else if ("mono".equals(subFont)) o.add("--freetype-font=monospace");
        if (subBold) o.add("--freetype-bold");
        if ("high".equals(subPos)) o.add("--sub-margin=90");
        if ("box".equals(subBg)) {
            o.add("--freetype-background-opacity=204");
            o.add("--freetype-background-color=0");
            o.add("--freetype-outline-thickness=0");
        }
        return o;
    }

    void setResizeMode(int mode) {
        resizeMode = mode;
        applyScale();
    }

    private void applyScale() {
        if (released) return;
        mp.setVideoScale(resizeMode == AspectRatioFrameLayout.RESIZE_MODE_ZOOM ? MediaPlayer.ScaleType.SURFACE_FIT_SCREEN
                : resizeMode == AspectRatioFrameLayout.RESIZE_MODE_FILL ? MediaPlayer.ScaleType.SURFACE_FILL : MediaPlayer.ScaleType.SURFACE_BEST_FIT);
    }

    // ----- État vu par l'interface -----

    private int playbackState() {
        if (error != null || !prepared || items.isEmpty()) return Player.STATE_IDLE;
        if (ended) return Player.STATE_ENDED;
        return !started || buffering ? Player.STATE_BUFFERING : Player.STATE_READY;
    }

    private long position() {
        if (released || !started) return started ? lastPosition : startMs;
        long length = items.isEmpty() ? C.TIME_UNSET : items.get(index).lengthMs;
        if (atEnd && length != C.TIME_UNSET) return length;
        if (seekTarget != C.TIME_UNSET) {
            if (SystemClock.elapsedRealtime() - seekAt < 1500) return seekTarget;
            seekTarget = C.TIME_UNSET;
        }
        lastPosition = Math.max(0, mp.getTime());
        return lastPosition;
    }

    @Override
    protected State getState() {
        int state = playbackState();
        State.Builder s = new State.Builder()
                .setAvailableCommands(new Player.Commands.Builder().addAllCommands().build())
                .setPlayWhenReady(playWhenReady, playWhenReadyReason)
                .setPlaybackParameters(parameters)
                .setTrackSelectionParameters(selection)
                .setSeekBackIncrementMs(10000)
                .setSeekForwardIncrementMs(10000)
                .setPlaybackState(state)
                .setPlayerError(error)
                .setIsLoading(state == Player.STATE_BUFFERING);
        if (!items.isEmpty()) {
            ImmutableList.Builder<MediaItemData> list = ImmutableList.builder();
            for (int i = 0; i < items.size(); i++) {
                Entry e = items.get(i);
                MediaItemData.Builder d = new MediaItemData.Builder(e.uid)
                        .setMediaItem(e.item)
                        .setIsSeekable(!live)
                        .setIsDynamic(live)
                        .setDurationUs(live || e.lengthMs == C.TIME_UNSET ? C.TIME_UNSET : e.lengthMs * 1000);
                if (live) d.setLiveConfiguration(MediaItem.LiveConfiguration.UNSET);
                if (i == index) d.setTracks(tracks);
                list.add(d.build());
            }
            s.setPlaylist(list.build())
                    .setCurrentMediaItemIndex(index)
                    .setContentPositionMs(this::position)
                    .setContentBufferedPositionMs(this::position);
            if (autoTransition) s.setPositionDiscontinuity(Player.DISCONTINUITY_REASON_AUTO_TRANSITION, 0);
            if (firstFrame) s.setNewlyRenderedFirstFrame(true);
        }
        autoTransition = false;
        firstFrame = false;
        return s.build();
    }

    // ----- Média -----

    private void load(long at) {
        Entry e = items.get(index);
        final int gen = ++generation;
        loadedUid = e.uid;
        started = false;
        buffering = false;
        rebufferPending = false;
        atEnd = false;
        ended = false;
        error = null;
        startMs = Math.max(0, at);
        lastPosition = startMs;
        seekTarget = C.TIME_UNSET;
        tracks = Tracks.EMPTY;
        handler.removeCallbacks(rebuffer);
        handler.removeCallbacks(tracksLater);
        Media media = new Media(libVlc, e.item.localConfiguration.uri);
        if (agent != null) media.addOption(":http-user-agent=" + agent);
        media.setHWDecoderEnabled(true, false);
        mp.setMedia(media);
        media.release();
        mp.setEventListener(event -> {
            if (gen == generation && !released) onEvent(event);
        });
        mp.play();
    }

    private long subtitleDelay; // microsecondes, positif : plus tard

    void setSubtitleDelay(long us) {
        subtitleDelay = us;
        if (started) mp.setSpuDelay(us);
    }

    private void onEvent(MediaPlayer.Event event) {
        switch (event.type) {
            case MediaPlayer.Event.Playing:
                if (!started) {
                    started = true;
                    if (startMs > 0 && !live) {
                        mp.setTime(startMs);
                        seekTarget = startMs;
                        seekAt = SystemClock.elapsedRealtime();
                    }
                    if (parameters.speed != 1f) mp.setRate(parameters.speed);
                    if (subtitleDelay != 0) mp.setSpuDelay(subtitleDelay);
                    applyScale();
                    handler.postDelayed(tracksLater, 1500);
                }
                if (!playWhenReady) mp.pause();
                break;
            case MediaPlayer.Event.LengthChanged:
                long length = event.getLengthChanged();
                items.get(index).lengthMs = length > 0 ? length : C.TIME_UNSET;
                break;
            case MediaPlayer.Event.Buffering:
                if (event.getBuffering() >= 100f) {
                    handler.removeCallbacks(rebuffer);
                    rebufferPending = false;
                    if (!buffering) return;
                    buffering = false;
                    break;
                }
                // Une courte reprise de tampon ne fait pas réapparaître les commandes.
                if (started && !buffering && !rebufferPending) {
                    rebufferPending = true;
                    handler.postDelayed(rebuffer, 600);
                }
                return;
            case MediaPlayer.Event.TimeChanged:
                if (seekTarget != C.TIME_UNSET && Math.abs(event.getTimeChanged() - seekTarget) < 3000) seekTarget = C.TIME_UNSET;
                return; // la position est lue à la demande
            case MediaPlayer.Event.Vout:
                if (event.getVoutCount() == 0) return;
                applyScale();
                firstFrame = true;
                break;
            case MediaPlayer.Event.ESAdded:
            case MediaPlayer.Event.ESDeleted:
                handler.removeCallbacks(tracksLater);
                handler.postDelayed(tracksLater, 400);
                return;
            case MediaPlayer.Event.EncounteredError:
                fail();
                break;
            case MediaPlayer.Event.EndReached:
                reachedEnd();
                break;
            default:
                return;
        }
        invalidateState();
    }

    private void fail() {
        boolean wasStarted = started;
        startMs = position();
        lastPosition = startMs;
        started = false;
        buffering = false;
        generation++;
        loadedUid = null;
        handler.removeCallbacks(rebuffer);
        handler.removeCallbacks(tracksLater);
        mp.stop();
        // Flux coupé en route : passager (le direct est retenté) ; jamais démarré : adresse de secours ou autre moteur.
        error = new PlaybackException("Flux indisponible", null,
                wasStarted ? PlaybackException.ERROR_CODE_IO_UNSPECIFIED : PlaybackException.ERROR_CODE_UNSPECIFIED);
    }

    private void reachedEnd() {
        // Un direct ne se termine pas, et un flux fini sans avoir démarré est un échec.
        if (live || !started) {
            fail();
            return;
        }
        long length = items.get(index).lengthMs;
        lastPosition = length != C.TIME_UNSET ? length : position();
        atEnd = true;
        buffering = false;
        seekTarget = C.TIME_UNSET;
        if (index >= items.size() - 1) ended = true;
        else if (pauseAtEnd) {
            playWhenReady = false;
            playWhenReadyReason = Player.PLAY_WHEN_READY_CHANGE_REASON_END_OF_MEDIA_ITEM;
        } else {
            index++;
            autoTransition = true;
            load(0);
        }
    }

    // ----- Pistes audio et sous-titres -----

    private static String audioMime(String codec) {
        String c = codec == null ? "" : codec.toLowerCase(Locale.ROOT);
        if (c.contains("e-ac3") || c.contains("eac3") || c.contains("e-ac-3")) return MimeTypes.AUDIO_E_AC3;
        if (c.contains("a52") || c.contains("a/52") || c.contains("ac3")) return MimeTypes.AUDIO_AC3;
        if (c.contains("dts")) return MimeTypes.AUDIO_DTS;
        if (c.contains("aac")) return MimeTypes.AUDIO_AAC;
        if (c.contains("opus")) return MimeTypes.AUDIO_OPUS;
        if (c.contains("mpeg")) return MimeTypes.AUDIO_MPEG;
        return "audio/x-unknown";
    }

    private void addGroups(List<Tracks.Group> into, boolean audio, MediaPlayer.TrackDescription[] list, int selected, SparseArray<IMedia.Track> info) {
        if (list == null) return;
        for (MediaPlayer.TrackDescription d : list) {
            if (d.id < 0) continue;
            String id = (audio ? "a" : "s") + d.id;
            IMedia.Track t = info.get(d.id);
            Format.Builder f = new Format.Builder().setId(id).setLabel(d.name);
            if (t != null && t.language != null && !t.language.isEmpty()) f.setLanguage(t.language);
            if (audio) {
                f.setSampleMimeType(audioMime(t == null ? null : t.codec));
                if (t instanceof IMedia.AudioTrack && ((IMedia.AudioTrack) t).channels > 0) f.setChannelCount(((IMedia.AudioTrack) t).channels);
            } else {
                f.setSampleMimeType(MimeTypes.APPLICATION_SUBRIP);
            }
            into.add(new Tracks.Group(new TrackGroup(id, f.build()), false, new int[] {C.FORMAT_HANDLED}, new boolean[] {d.id == selected}));
        }
    }

    private Tracks buildTracks(int audio, int subtitle) {
        SparseArray<IMedia.Track> info = new SparseArray<>();
        IMedia media = mp.getMedia();
        if (media != null) {
            for (int i = 0; i < media.getTrackCount(); i++) {
                IMedia.Track t = media.getTrack(i);
                if (t != null) info.put(t.id, t);
            }
            media.release();
        }
        List<Tracks.Group> groups = new ArrayList<>();
        addGroups(groups, true, mp.getAudioTracks(), audio, info);
        addGroups(groups, false, mp.getSpuTracks(), subtitle, info);
        return new Tracks(groups);
    }

    /** Piste voulue pour ce type : celle choisie à la main, sinon la langue préférée ; -1 si aucune ne s'impose. */
    private int wanted(int type, List<String> preferred) {
        for (TrackGroup chosen : selection.overrides.keySet()) {
            for (Tracks.Group g : tracks.getGroups()) {
                if (g.getType() == type && g.getMediaTrackGroup().id.equals(chosen.id)
                        && java.util.Objects.equals(g.getTrackFormat(0).language, chosen.getFormat(0).language)) return trackId(g);
            }
        }
        for (String language : preferred) {
            for (Tracks.Group g : tracks.getGroups()) {
                String l = g.getTrackFormat(0).language;
                if (g.getType() == type && l != null && (l.equals(language) || l.startsWith(language + "-"))) return trackId(g);
            }
        }
        return -1;
    }

    private static int trackId(Tracks.Group g) {
        return Integer.parseInt(g.getMediaTrackGroup().id.substring(1));
    }

    private void syncTracks() {
        if (released || !started) return;
        int audio = mp.getAudioTrack();
        int subtitle = mp.getSpuTrack();
        tracks = buildTracks(audio, subtitle);
        int wantAudio = wanted(C.TRACK_TYPE_AUDIO, selection.preferredAudioLanguages);
        boolean off = selection.disabledTrackTypes.contains(C.TRACK_TYPE_TEXT);
        int wantSubtitle = off ? -1 : wanted(C.TRACK_TYPE_TEXT, selection.preferredTextLanguages);
        if (wantAudio >= 0 && wantAudio != audio) {
            mp.setAudioTrack(wantAudio);
            audio = wantAudio;
        }
        if ((off || wantSubtitle >= 0) && wantSubtitle != subtitle) {
            mp.setSpuTrack(wantSubtitle);
            subtitle = wantSubtitle;
        }
        tracks = buildTracks(audio, subtitle);
    }

    // ----- Commandes reçues de l'interface -----

    private static ListenableFuture<?> done() {
        return Futures.immediateVoidFuture();
    }

    @Override
    protected ListenableFuture<?> handleSetMediaItems(List<MediaItem> mediaItems, int startIndex, long startPositionMs) {
        items.clear();
        for (MediaItem m : mediaItems) items.add(new Entry(m));
        index = startIndex == C.INDEX_UNSET ? 0 : Math.max(0, Math.min(items.size() - 1, startIndex));
        startMs = startPositionMs == C.TIME_UNSET ? 0 : startPositionMs;
        lastPosition = startMs;
        loadedUid = null;
        started = false;
        atEnd = false;
        ended = false;
        if (prepared && !items.isEmpty()) load(startMs);
        return done();
    }

    @Override
    protected ListenableFuture<?> handleReplaceMediaItems(int fromIndex, int toIndex, List<MediaItem> mediaItems) {
        List<Entry> fresh = new ArrayList<>();
        for (MediaItem m : mediaItems) fresh.add(new Entry(m));
        items.subList(fromIndex, toIndex).clear();
        items.addAll(fromIndex, fresh);
        index = Math.max(0, Math.min(items.size() - 1, index));
        return done();
    }

    @Override
    protected ListenableFuture<?> handlePrepare() {
        boolean reload = !prepared || error != null || ended;
        prepared = true;
        error = null;
        if (!items.isEmpty() && (reload || loadedUid != items.get(index).uid)) load(startMs);
        return done();
    }

    @Override
    protected ListenableFuture<?> handleSetPlayWhenReady(boolean value) {
        playWhenReady = value;
        playWhenReadyReason = Player.PLAY_WHEN_READY_CHANGE_REASON_USER_REQUEST;
        if (!prepared || error != null || loadedUid == null) return done();
        if (value) {
            if (atEnd && index < items.size() - 1) {
                index++;
                load(0);
            } else if (started && !atEnd) {
                mp.play();
            }
        } else if (started && !atEnd) {
            mp.pause();
        }
        return done();
    }

    @Override
    protected ListenableFuture<?> handleSeek(int mediaItemIndex, long positionMs, int seekCommand) {
        if (items.isEmpty()) return done();
        int target = mediaItemIndex == C.INDEX_UNSET ? index : Math.max(0, Math.min(items.size() - 1, mediaItemIndex));
        long to = positionMs == C.TIME_UNSET ? 0 : Math.max(0, positionMs);
        boolean other = target != index || loadedUid != items.get(target).uid;
        index = target;
        if (!prepared || error != null) {
            startMs = to;
            lastPosition = to;
        } else if (other || ended || atEnd) {
            load(to);
        } else if (!started) {
            startMs = to;
        } else {
            mp.setTime(to);
            seekTarget = to;
            seekAt = SystemClock.elapsedRealtime();
            lastPosition = to;
        }
        return done();
    }

    @Override
    protected ListenableFuture<?> handleSetPlaybackParameters(PlaybackParameters value) {
        parameters = value;
        if (started) mp.setRate(value.speed);
        return done();
    }

    @Override
    protected ListenableFuture<?> handleSetTrackSelectionParameters(TrackSelectionParameters value) {
        selection = value;
        syncTracks();
        return done();
    }

    @Override
    protected ListenableFuture<?> handleStop() {
        prepared = false;
        started = false;
        generation++;
        loadedUid = null;
        mp.stop();
        return done();
    }

    @Override
    protected ListenableFuture<?> handleRelease() {
        if (started) lastPosition = position();
        released = true;
        generation++;
        handler.removeCallbacksAndMessages(null);
        mp.setEventListener(null);
        mp.stop();
        mp.detachViews();
        mp.release();
        libVlc.release();
        return done();
    }
}
