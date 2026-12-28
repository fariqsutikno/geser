'use strict';

// Connect an AI app to the local MCP server started by run.sh or run.bat.

const ALAMAT_INFO_MCP = '/api/mcp-info';

async function ambilInfoMcp() {
  const jawaban = await fetch(ALAMAT_INFO_MCP, { cache: 'no-store' });
  if (!jawaban.ok) throw new Error('No MCP server');
  return jawaban.json();
}

function bukaDialogMcp() {
  ambilInfoMcp().then(bukaIsiMcp, () => bukaDialog('Connect AI',
    h('p', {}, 'MCP is not running. Start Geser with run.sh (macOS, Linux) or run.bat (Windows), then open the address it prints.')));
}

function bukaIsiMcp(info) {
  const area = h('textarea', { class: 'kode-mcp', readonly: true, spellcheck: 'false', 'aria-label': 'MCP setup prompt', rows: 12 });
  area.value = info.prompt;
  const status = h('span', { class: 'petunjuk', role: 'status' });
  const salin = async () => {
    try {
      await navigator.clipboard.writeText(area.value);
      status.textContent = 'Copied.';
    } catch {
      area.select();
      status.textContent = 'Copy the selected text.';
    }
  };
  const dialog = bukaDialog('Connect AI',
    h('p', {}, 'Paste this prompt into any AI agent or AI app (Antigravity, Claude Code, Codex, Cursor or another MCP client). The AI adds the local server and uses its tools. Each MCP session has its own design; files go to the output folder.'),
    area,
    h('div', { class: 'baris' }, tombol([gambarIcon('copy'), 'Copy prompt'], salin, { class: 'berikon utama' }), status));
  dialog.classList.add('dialog-mcp');
  dialog.addEventListener('close', () => dialog.classList.remove('dialog-mcp'), { once: true });
  area.focus();
  area.setSelectionRange(0, 0);
  area.scrollTop = 0;
}

const tombolMcp = cari('mcp');
tombolMcp.append(gambarIcon('plug'), h('span', { class: 'teks-mcp' }, 'MCP'));
tombolMcp.onclick = bukaDialogMcp;
