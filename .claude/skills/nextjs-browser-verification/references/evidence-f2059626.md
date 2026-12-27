browserType.launch: Executable doesn't exist at /home/rafael/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell
╔═════════════════════════════════════════════════════════════════════════╗
║ Looks like Playwright Test or Playwright was just installed or updated. ║

ls ~/.cache/ms-playwright/chromium_headless_shell-1248/ ... sed -i 's|chromium.launch()|chromium.launch({ executablePath: process.env.EXE })|' ... EXE=$(ls -d ~/.cache/ms-playwright/chromium_headless_shell-1248/*/chrome-headless-shell | head -1)
DEPENDENCIES_VALIDATED / INSTALLATION_COMPLETE / chrome-headless-shell-linux64
1280 entrar: demo=0 esqueci=1 aviso=1