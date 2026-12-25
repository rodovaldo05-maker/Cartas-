package com.arenadopersonagem.jogo;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.DialogInterface;
import android.content.Intent;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** O jogo inteiro é uma página dentro do app; esta tela só a abre, em tela cheia, e cuida do que é do aparelho. */
public class Arena extends Activity {
  static final String PAGINA = "file:///android_asset/index.html";
  /** Primeira versão do WebView com tudo o que o jogo usa (`translate` e `scale` soltos no CSS). */
  static final int WEBVIEW_MINIMO = 104;
  WebView tela;

  @Override protected void onCreate(Bundle guardado) {
    super.onCreate(guardado);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    setVolumeControlStream(AudioManager.STREAM_MUSIC);
    try { abre(); } catch (RuntimeException semWebView) { avisaVelho(false); return; }
    final int v = versao(tela.getSettings().getUserAgentString());
    if (v > 0 && v < WEBVIEW_MINIMO) avisaVelho(true); else tela.loadUrl(PAGINA);
  }

  private void abre() {
    tela = new WebView(this);
    final WebSettings s = tela.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true); // recordes, visuais e opções
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setTextZoom(100); // a letra grande do sistema desmontaria os painéis
    s.setSupportZoom(false);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    s.setBlockNetworkLoads(true);
    tela.setBackgroundColor(getResources().getColor(R.color.noite, getTheme()));
    tela.setOverScrollMode(View.OVER_SCROLL_NEVER);
    tela.setVerticalScrollBarEnabled(false);
    tela.setHorizontalScrollBarEnabled(false);
    tela.setHapticFeedbackEnabled(false);
    tela.setOnLongClickListener(new View.OnLongClickListener() { // segurar um botão não seleciona texto
      @Override public boolean onLongClick(View v) { return true; }
    });
    tela.setWebViewClient(new WebViewClient() {
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !PAGINA.equals(r.getUrl().toString()); }
      @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { // faltou memória: reabre o jogo em vez de fechar o app
        if (v == tela) { solta(); if (!isFinishing()) recreate(); }
        return true;
      }
    });
    setContentView(tela);
    tela.setFocusableInTouchMode(true);
    tela.requestFocus(); // sem foco, o controle não chega ao jogo
  }

  static int versao(String agente) {
    final Matcher m = Pattern.compile("Chrome/(\\d+)").matcher(agente == null ? "" : agente);
    return m.find() ? Integer.parseInt(m.group(1)) : 0;
  }

  private void avisaVelho(boolean podeTentar) {
    final AlertDialog.Builder b = new AlertDialog.Builder(this).setTitle(R.string.velho_titulo).setMessage(R.string.velho_texto).setCancelable(false)
        .setPositiveButton(R.string.velho_loja, new DialogInterface.OnClickListener() {
          @Override public void onClick(DialogInterface d, int i) {
            try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=com.google.android.webview"))); } catch (RuntimeException semLoja) { /* aparelho sem Play Store */ }
            finish();
          }
        });
    if (podeTentar) b.setNegativeButton(R.string.velho_tenta, new DialogInterface.OnClickListener() {
      @Override public void onClick(DialogInterface d, int i) { tela.loadUrl(PAGINA); }
    });
    b.show();
  }

  /** Voltar faz o que o Esc faz no jogo (pausa, fecha a janela, volta ao início); no início, o app vai para o fundo. */
  @Override public void onBackPressed() {
    if (tela == null) { finish(); return; }
    tela.evaluateJavascript("!!(window.__voltar&&window.__voltar())", new ValueCallback<String>() {
      @Override public void onReceiveValue(String tratou) { if (!"true".equals(tratou)) moveTaskToBack(true); }
    });
  }

  /** O Android transforma em "voltar" o botão do controle que ninguém usou; numa luta isso pausaria a cada esquiva. */
  @Override public boolean dispatchKeyEvent(KeyEvent e) {
    if (e.getKeyCode() == KeyEvent.KEYCODE_BACK && (e.getFlags() & KeyEvent.FLAG_FALLBACK) != 0) return true;
    return super.dispatchKeyEvent(e);
  }

  @Override public void onWindowFocusChanged(boolean tem) {
    super.onWindowFocusChanged(tem);
    if (tem) telaCheia();
  }

  @SuppressWarnings("deprecation")
  private void telaCheia() {
    if (Build.VERSION.SDK_INT >= 30) {
      getWindow().setDecorFitsSystemWindows(false);
      final WindowInsetsController c = getWindow().getInsetsController();
      if (c == null) return;
      c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
      c.hide(WindowInsets.Type.systemBars());
    } else {
      getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
          | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }
  }

  // a página percebe que saiu da tela, pausa a luta e cala o som sozinha
  @Override protected void onPause() { if (tela != null) tela.onPause(); super.onPause(); }
  @Override protected void onResume() { super.onResume(); if (tela != null) { tela.onResume(); tela.requestFocus(); } }

  private void solta() {
    if (tela == null) return;
    final WebView v = tela; tela = null;
    if (v.getParent() instanceof android.view.ViewGroup) ((android.view.ViewGroup) v.getParent()).removeView(v);
    v.destroy();
  }

  @Override protected void onDestroy() { solta(); super.onDestroy(); }
}
