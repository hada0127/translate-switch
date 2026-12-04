// 설치 템플릿의 정본은 host/mac·host/win이다. 내려받기와 테스트가 같은 조립 함수를 쓴다.
function gwAssembleInstaller(os, templateText, hostText, extIds) {
  if (!['mac', 'win'].includes(os)) throw new Error('Unsupported OS');
  if (!templateText.includes('__HOST_PAYLOAD__') || !templateText.includes('__EXT_IDS__')) throw new Error('Missing installer placeholders');
  if (!Array.isArray(extIds) || !extIds.length || extIds.some((id) => !/^[a-p]{32}$/.test(id))) throw new Error('Invalid extension IDs');
  if (os === 'mac' && /^__TS_HOST_EOF__\r?$/m.test(hostText)) throw new Error('Host heredoc delimiter collision');
  if (os === 'win' && /^'@/m.test(hostText)) throw new Error('Host here-string delimiter collision');
  const ids = JSON.stringify([...new Set(extIds)]);
  // 콜백 치환: 호스트 본문의 $&, $` 같은 셸 문자를 replace 문법으로 해석하지 않는다.
  const assembled = templateText.replace(/__HOST_PAYLOAD__|__EXT_IDS__/g, (key) => key === '__HOST_PAYLOAD__' ? hostText : ids);
  if (/__HOST_PAYLOAD__|__EXT_IDS__/.test(assembled)) throw new Error('Unresolved installer placeholders');
  return assembled;
}
async function gwDownloadInstaller(os) {
  if (!['mac', 'win'].includes(os)) throw new Error('Unsupported OS');
  const suffix = os === 'mac' ? 'sh' : 'bat';
  const hostFile = os === 'mac' ? 'host.sh' : 'host.ps1';
  const read = async (path) => {
    const response = await fetch(chrome.runtime.getURL(path));
    if (!response.ok) throw new Error('Installer resource unavailable');
    return response.text();
  };
  const [template, host] = await Promise.all([read(`host/${os}/install.${suffix}`), read(`host/${os}/${hostFile}`)]);
  const text = gwAssembleInstaller(os, template, host, [GW_STORE_ID, chrome.runtime.id]);
  const url = URL.createObjectURL(new Blob([text], { type: 'application/octet-stream' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `translate-switch-install-${os}.${suffix}`;
  document.body.append(link);
  link.click();
  link.remove();
  // 브라우저가 다운로드를 시작할 시간을 준 뒤 Blob을 해제한다.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
