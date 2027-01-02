package app.loadlog;

import android.os.Bundle;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    // The web app keeps a "guard" history entry while there is something to go back from (js/app.js, DECISIONS #37)
    private static final String GO_BACK = "(history.state && history.state.gym === 'guard') ? (history.back(), true) : false";

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(FolderBackupPlugin.class); // automatic backups to a folder the user picks (DECISIONS #52)
        super.onCreate(savedInstanceState);
        // Capacitor leaves the back gesture to Android, which closes the app. Let the web app close its open window or go
        // back a page first; with nothing left, the app goes to the background (DECISIONS #90).
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                if (getBridge() == null) {
                    moveTaskToBack(true);
                    return;
                }
                getBridge().getWebView().evaluateJavascript(GO_BACK, (handled) -> {
                    if (!"true".equals(handled)) moveTaskToBack(true);
                });
            }
        });
    }
}
