export default function handler(req, res) {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Ho_Chi_Minh',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hourCycle: 'h23',
  });

  const parts = Object.fromEntries(
    formatter.formatToParts(now).map(({ type, value }) => [type, Number(value)])
  );

  const h = parts.hour % 12;
  const m = parts.minute;
  const s = parts.second;

  // Tính góc ban đầu (0 độ = hướng 12 giờ)
  const secDeg = s * 6;
  const minDeg = m * 6 + s * 0.1;
  const hourDeg = h * 30 + m * 0.5 + s * (0.5 / 60);

  // Tạo 12 vạch giờ
  const ticks = Array.from({ length: 12 }, (_, i) => {
    const isQuarter = i % 3 === 0;
    const angle = i * 30;
    return `<line x1="0" y1="${isQuarter ? -74 : -78}" x2="0" y2="-84"
                  stroke="${isQuarter ? '#e6edf3' : '#6e7681'}"
                  stroke-width="${isQuarter ? 3 : 1.5}"
                  stroke-linecap="round"
                  transform="rotate(${angle})" />`;
  }).join('\n');

  const svg = `
  <svg width="200" height="200" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
    <style>
      .hand-hour {
        transform-origin: 0px 0px;
        animation: rotateHour 43200s linear infinite;
      }
      .hand-min {
        transform-origin: 0px 0px;
        animation: rotateMin 3600s linear infinite;
      }
      .hand-sec {
        transform-origin: 0px 0px;
        animation: rotateSec 60s linear infinite;
      }
      @keyframes rotateHour {
        from { transform: rotate(${hourDeg}deg); }
        to   { transform: rotate(${hourDeg + 360}deg); }
      }
      @keyframes rotateMin {
        from { transform: rotate(${minDeg}deg); }
        to   { transform: rotate(${minDeg + 360}deg); }
      }
      @keyframes rotateSec {
        from { transform: rotate(${secDeg}deg); }
        to   { transform: rotate(${secDeg + 360}deg); }
      }
    </style>

    <!-- Mặt đồng hồ -->
    <circle cx="100" cy="100" r="94" fill="#0d1117" stroke="#30363d" stroke-width="4" />

    <!-- Đưa gốc tọa độ về tâm (100, 100) để xoay chính xác trên mọi trình duyệt -->
    <g transform="translate(100, 100)">
      ${ticks}

      <text x="0" y="38" text-anchor="middle" fill="#8b949e"
            font-family="monospace" font-size="11" font-weight="bold">
        UTC+7
      </text>

      <!-- Kim giờ -->
      <line class="hand-hour" x1="0" y1="10" x2="0" y2="-45"
            stroke="#e6edf3" stroke-width="5" stroke-linecap="round" />

      <!-- Kim phút -->
      <line class="hand-min" x1="0" y1="14" x2="0" y2="-65"
            stroke="#58a6ff" stroke-width="3.5" stroke-linecap="round" />

      <!-- Kim giây -->
      <line class="hand-sec" x1="0" y1="18" x2="0" y2="-72"
            stroke="#f85149" stroke-width="1.8" stroke-linecap="round" />

      <!-- Trục tâm -->
      <circle cx="0" cy="0" r="4.5" fill="#f85149" />
      <circle cx="0" cy="0" r="1.8" fill="#0d1117" />
    </g>
  </svg>
  `.trim();

  res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate, max-age=0');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.status(200).send(svg);
}
