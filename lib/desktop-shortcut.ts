/**
 * Desktop shortcut generator utility for ScriptIQ
 */

export function downloadDesktopShortcut(appUrl: string = "http://localhost:3000") {
  const content = `[InternetShortcut]\nURL=${appUrl}\nIconIndex=14\nIconFile=C:\\Windows\\System32\\shell32.dll\nIDList=\nHotKey=0\n[{000214A0-0000-0000-C000-000000000046}]\nProp3=19,2\n`;

  const blob = new Blob([content], { type: "application/x-mswinurl" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "ScriptIQ.url";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
