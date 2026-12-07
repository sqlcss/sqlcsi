const fs = require('fs');
const path = require('path');
const dir = 'C:\\Temp\\2611160060001017';
const out = [];

function readText(filePath) {
  const buf = fs.readFileSync(filePath);
  if (buf[0] === 0xff && buf[1] === 0xfe) return buf.toString('utf16le', 2);
  if (buf[1] === 0x00) return buf.toString('utf16le');
  return buf.toString('utf8');
}

out.push('=== .dmp FILES IN DIRECTORY ===');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.dmp') || f.endsWith('.mdmp')).sort();
for (const f of files) {
  const st = fs.statSync(path.join(dir, f));
  out.push(f + ' | size=' + st.size + ' (' + (st.size/1024/1024).toFixed(2) + ' MB) | mtime=' + st.mtime.toISOString());
}

out.push('\n=== SQLDUMPER_ERRORLOG.log SESSIONS ===');
const dumperLog = readText(path.join(dir, 'SQLDUMPER_ERRORLOG.log'));
const dumperLines = dumperLog.split(/\r?\n/);
for (const line of dumperLines) {
  if (/TraceLogging|ProcessID|ThreadId|Flags =|MiniDumpFlags|DumpUID|associated with file|Stack signature|SQL Dumper Flags|MINIDUMP_TYPE|MiniDump completed|Total memory added|Trying to get callstack|ErrorText|ErrorDetails|Dump Identity|Product version of module.*sqlservr|SQLDumper\.exe ended|<CallStack>|<\/CallStack>|^sql|^ntdll|^KERNELBASE|^kernel32/.test(line)) {
    out.push(line);
  }
}

for (let i = 1; i <= 12; i++) {
  const num = String(i).padStart(4, '0');
  out.push('\n=======================================================');
  out.push('=== SQLDump' + num + '.txt ===');
  const txtPath = path.join(dir, 'SQLDump' + num + '.txt');
  if (fs.existsSync(txtPath)) {
    out.push(readText(txtPath));
  }
  out.push('=== SQLDump' + num + '.log (KEY LINES) ===');
  const logPath = path.join(dir, 'SQLDump' + num + '.log');
  if (fs.existsSync(logPath)) {
    const logLines = readText(logPath).split(/\r?\n/);
    for (let j = 0; j < logLines.length; j++) {
      const l = logLines[j];
      if (j < 35 || /appears to be non-yielding|Process 0:|Server\s+\*+|BEGIN STACK DUMP|Short Stack Dump|Stack Signature|External dump process|Error:\s+1788|Error:\s+1789|Latch|deadlock|Stalled|non-yielding|copied stack|SQLDump|Current time is/i.test(l)) {
        out.push('[L' + (j+1) + '] ' + l);
      }
    }
  }
}

fs.writeFileSync(path.join(dir, '_dump_summary_parsed.txt'), out.join('\n'), 'utf8');
console.log('Done, lines:', out.length);
