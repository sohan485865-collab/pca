package com.msrit.pharmacarepro;

import android.graphics.Color;
import android.os.Bundle;
import androidx.core.view.WindowCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        WindowCompat.setDecorFitsSystemWindows(getWindow(), true);
        try {
            getWindow().setStatusBarColor(Color.parseColor("#0f766e"));
            getWindow().setNavigationBarColor(Color.parseColor("#0f172a"));
        } catch (Exception ignored) {}
    }
}

