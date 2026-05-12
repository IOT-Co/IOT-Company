#pragma once

// Captive portal HTML — served from PROGMEM to save heap.
// Placeholder {{NETWORKS}} is replaced at runtime with <option> tags.
// Placeholder {{DEVICE_ID}} is replaced with the device serial.

const char PORTAL_HTML[] PROGMEM = R"rawhtml(
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
<title>Connect Your Device</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;
       background:#f0f4ff;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:16px}
  .card{background:#fff;border-radius:20px;padding:32px 24px;max-width:400px;width:100%;
        box-shadow:0 4px 24px rgba(0,0,0,.10)}
  .logo{text-align:center;margin-bottom:8px}
  .logo span{display:inline-block;background:#2563eb;color:#fff;font-size:11px;font-weight:700;
             letter-spacing:.15em;text-transform:uppercase;padding:5px 14px;border-radius:99px}
  h1{text-align:center;font-size:22px;font-weight:700;color:#0f172a;margin:16px 0 4px}
  .sub{text-align:center;color:#64748b;font-size:14px;margin-bottom:24px}
  label{display:block;font-size:13px;font-weight:600;color:#374151;margin-bottom:6px}
  input,select{width:100%;padding:12px 14px;border:1.5px solid #e2e8f0;border-radius:10px;
               font-size:15px;color:#0f172a;background:#f8fafc;outline:none;
               transition:border-color .2s;-webkit-appearance:none}
  input:focus,select:focus{border-color:#2563eb;background:#fff}
  .field{margin-bottom:18px}
  .optional{font-size:11px;font-weight:400;color:#94a3b8;margin-left:4px}
  .btn{width:100%;padding:14px;background:#2563eb;color:#fff;border:none;border-radius:12px;
       font-size:16px;font-weight:700;cursor:pointer;margin-top:8px;transition:background .2s}
  .btn:active{background:#1d4ed8}
  .hint{text-align:center;margin-top:16px;font-size:12px;color:#94a3b8}
  .sep{display:flex;align-items:center;gap:10px;margin:8px 0 18px}
  .sep hr{flex:1;border:none;border-top:1px solid #e2e8f0}
  .sep span{font-size:12px;color:#94a3b8}
</style>
</head>
<body>
<div class="card">
  <div class="logo"><span>EnviroWatch</span></div>
  <h1>Connect Your Device</h1>
  <p class="sub">Enter your WiFi details to get started.</p>

  <form method="POST" action="/save" id="form">
    <div class="field">
      <label>WiFi Name</label>
      <select name="ssid" id="ssid" required>
        <option value="" disabled selected>Select your WiFi network…</option>
        {{NETWORKS}}
      </select>
    </div>

    <div class="field">
      <label>WiFi Password</label>
      <input type="password" name="pass" id="pass" placeholder="Enter your WiFi password" autocomplete="off">
    </div>

    <div class="sep"><hr><span>Optional</span><hr></div>

    <div class="field">
      <label>Device Name <span class="optional">(leave blank for auto)</span></label>
      <input type="text" name="name" placeholder="e.g. Walk-in Fridge" maxlength="40" autocomplete="off">
    </div>

    <div class="field">
      <label>Location</label>
      <select name="loc">
        <option value="Kitchen">Kitchen</option>
        <option value="Fridge">Fridge</option>
        <option value="Freezer">Freezer</option>
        <option value="Storage">Storage</option>
        <option value="Front of House">Front of House</option>
        <option value="Bar">Bar</option>
        <option value="Other">Other</option>
      </select>
    </div>

    <button type="submit" class="btn">Connect Device</button>
  </form>

  <p class="hint">Device ID: {{DEVICE_ID}}</p>
</div>
<script>
// Show password helper
var p=document.getElementById('pass');
p.addEventListener('dblclick',function(){p.type=p.type==='password'?'text':'password'});
</script>
</body>
</html>
)rawhtml";


const char PORTAL_CONNECTING[] PROGMEM = R"rawhtml(
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Connecting…</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;
       background:#f0f4ff;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:16px}
  .card{background:#fff;border-radius:20px;padding:40px 28px;max-width:380px;width:100%;
        box-shadow:0 4px 24px rgba(0,0,0,.10);text-align:center}
  .spinner{width:52px;height:52px;border:4px solid #e2e8f0;border-top-color:#2563eb;
           border-radius:50%;animation:spin 0.9s linear infinite;margin:0 auto 24px}
  @keyframes spin{to{transform:rotate(360deg)}}
  h2{font-size:20px;font-weight:700;color:#0f172a;margin-bottom:10px}
  p{color:#64748b;font-size:15px;line-height:1.5}
  .success{display:none}
  .success .check{font-size:52px;margin-bottom:16px}
  .success h2{color:#16a34a}
  .success p{color:#374151}
  .instr{margin-top:16px;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;
         padding:14px 16px;font-size:14px;color:#15803d;font-weight:500}
</style>
</head>
<body>
<div class="card" id="connecting">
  <div class="spinner"></div>
  <h2>Connecting your device…</h2>
  <p>This takes about 10 seconds.<br>Please wait.</p>
</div>
<div class="card success" id="success">
  <div class="check">✅</div>
  <h2>Device connected!</h2>
  <p>Your EnviroWatch device is online.</p>
  <div class="instr">Return to your dashboard.<br>Your device will appear automatically.</div>
</div>
<script>
// The device reboots after ~15 s. Show success UI after 12 s regardless.
setTimeout(function(){
  document.getElementById('connecting').style.display='none';
  document.getElementById('success').style.display='block';
}, 12000);
</script>
</body>
</html>
)rawhtml";
