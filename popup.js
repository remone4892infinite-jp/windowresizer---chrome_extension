const widthInput = document.getElementById('width');
const heightInput = document.getElementById('height');
const message = document.getElementById('message');

// 現在のウィンドウサイズを初期値として表示します。
chrome.windows.getCurrent((win) => {
  if (chrome.runtime.lastError || !win) return;
  if (Number.isFinite(win.width)) widthInput.value = win.width;
  if (Number.isFinite(win.height)) heightInput.value = win.height;
});

document.getElementById('apply').addEventListener('click', () => {
  message.textContent = '';
  const width = Number.parseInt(widthInput.value, 10);
  const height = Number.parseInt(heightInput.value, 10);

  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 200 || height < 200) {
    message.textContent = '幅・高さをそれぞれ200以上の数値で入力してください。';
    return;
  }

  chrome.windows.getCurrent((win) => {
    if (chrome.runtime.lastError || !win?.id) {
      message.textContent = 'ウィンドウを取得できませんでした。';
      return;
    }
    const resize = () => {
      chrome.windows.update(win.id, { width, height }, () => {
        if (chrome.runtime.lastError) {
          message.textContent = 'サイズを変更できませんでした。';
        } else {
          window.close();
        }
      });
    };

    // 最大化・最小化・全画面状態のままだと、サイズ変更や移動が反映されないことがあるため、
    // 先に通常状態へ戻してから幅・高さを適用します。
    if (win.state && win.state !== 'normal') {
      chrome.windows.update(win.id, { state: 'normal' }, () => {
        if (chrome.runtime.lastError) {
          message.textContent = '通常のウィンドウ状態に戻せませんでした。';
          return;
        }
        resize();
      });
    } else {
      resize();
    }
  });
});
