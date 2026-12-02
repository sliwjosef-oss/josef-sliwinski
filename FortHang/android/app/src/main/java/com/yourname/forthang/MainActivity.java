package com.yourname.forthang;

import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private boolean playlistActive = false;

    @Override
    protected void load() {
        super.load();
        WebView webView = getBridge().getWebView();
        if (webView != null) {
            webView.getSettings().setMediaPlaybackRequiresUserGesture(false);
            webView.addJavascriptInterface(new PlaylistBridge(), "FortHangAudio");
        }
    }

    @Override
    public void onPause() {
        super.onPause();
        keepPlaylistAlive();
    }

    @Override
    public void onStop() {
        super.onStop();
        keepPlaylistAlive();
    }

    @Override
    public void onDestroy() {
        playlistActive = false;
        PlaylistPlaybackService.stop(this);
        super.onDestroy();
    }

    private void keepPlaylistAlive() {
        if (!playlistActive || getBridge() == null) return;
        WebView webView = getBridge().getWebView();
        if (webView == null) return;
        webView.onResume();
        webView.resumeTimers();
    }

    private final class PlaylistBridge {
        @JavascriptInterface
        public void setPlaylistPlayback(boolean active, String title) {
            runOnUiThread(() -> {
                playlistActive = active;
                if (active) {
                    PlaylistPlaybackService.start(MainActivity.this, title);
                    keepPlaylistAlive();
                } else {
                    PlaylistPlaybackService.stop(MainActivity.this);
                }
            });
        }
    }
}
