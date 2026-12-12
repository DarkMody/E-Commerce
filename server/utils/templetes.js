const escapeHtml = (val) =>
  String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const otpLogin = (
  code,
  {
    device = "Unknown device",
    ip = "Unknown",
    time = new Date().toUTCString(),
  } = {},
) => {
  return `
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="light">
    <meta name="supported-color-schemes" content="light">
    <title>Your DarkZon sign-in code</title>
  </head>
  <body style="margin:0;padding:0;background:#f6f6f4;">
    <!-- preview text shown in the inbox list -->
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">Use this code to finish signing in. It expires in 5 minutes.</div>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f6f4;">
      <tr><td align="center" style="padding:32px 16px;">

        <table role="presentation" width="480" cellpadding="0" cellspacing="0"
              style="width:100%;max-width:480px;background:#ffffff;border:1px solid #e4e4df;border-radius:16px;font-family:Arial,Helvetica,sans-serif;">

          <tr><td style="padding:28px 32px 0;">
            <span style="font-size:22px;font-weight:800;letter-spacing:-0.5px;color:#111111;">Dark</span><span style="font-size:22px;font-weight:800;letter-spacing:-0.5px;color:#111111;background:#c6f432;border-radius:6px;padding:1px 7px;margin-left:2px;">Zon</span>
          </td></tr>

          <tr><td style="padding:24px 32px 0;">
            <h1 style="margin:0 0 8px;font-size:24px;line-height:1.25;color:#111111;">Confirm it&#39;s you</h1>
            <p style="margin:0;font-size:15px;line-height:1.6;color:#6b6b66;">We noticed a sign-in to your DarkZon account from a device we don&#39;t recognize. Use the code below to continue.</p>
          </td></tr>

          <tr><td style="padding:24px 32px 0;">
            <p style="margin:0 0 8px;font-size:13px;color:#6b6b66;">Your verification code</p>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
              <tr><td align="center" style="background:#c6f432;border-radius:12px;padding:18px 0;">
                <span style="font-family:'Courier New',Courier,monospace;font-size:38px;font-weight:700;letter-spacing:10px;padding-left:10px;color:#111111;">${code}</span>
              </td></tr>
            </table>
            <p style="margin:12px 0 0;font-size:13px;line-height:1.6;color:#6b6b66;">
              Expires in <strong style="color:#111111;">5 minutes</strong> and works only once.
              <strong style="color:#111111;">Never share it</strong>: DarkZon will never ask you for it.
            </p>
          </td></tr>

          
      <tr><td style="padding:24px 32px 0;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f6f4;border-radius:12px;">
          <tr><td style="padding:16px 18px;">
            <p style="margin:0 0 8px;font-size:13px;font-weight:700;color:#111111;">Sign-in details</p>
            <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
              
      <tr>
        <td style="padding:4px 0;font-size:13px;color:#6b6b66;width:96px;vertical-align:top;">Device</td>
        <td style="padding:4px 0;font-size:13px;color:#111111;font-weight:600;vertical-align:top;">${escapeHtml(device)}</td>
      </tr>
              
      <tr>
        <td style="padding:4px 0;font-size:13px;color:#6b6b66;width:96px;vertical-align:top;">IP address</td>
        <td style="padding:4px 0;font-size:13px;color:#111111;font-weight:600;vertical-align:top;">${escapeHtml(ip)}</td>
      </tr>
              
      <tr>
        <td style="padding:4px 0;font-size:13px;color:#6b6b66;width:96px;vertical-align:top;">Time</td>
        <td style="padding:4px 0;font-size:13px;color:#111111;font-weight:600;vertical-align:top;">${escapeHtml(time)}</td>
      </tr>
            </table>
          </td></tr>
        </table>
      </td></tr>
      <tr><td style="padding:16px 32px 0;">
        <p style="margin:0;font-size:14px;line-height:1.6;color:#111111;">
          <strong>Wasn't you?</strong> Don't enter the code. Someone may know your password,
          so change it as soon as you can.
        </p>
      </td></tr>

          <tr><td style="padding:28px 32px 28px;">
            <hr style="border:0;border-top:1px solid #e4e4df;margin:0 0 16px;">
            <p style="margin:0;font-size:12px;line-height:1.6;color:#9a9a94;">
              You received this email because this address was used on DarkZon.
              DarkZon is a portfolio project. &copy; 2026
            </p>
          </td></tr>

        </table>

      </td></tr>
    </table>
  </body>
  </html>`;
};

const otpRegister = (code) => {
  return `
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="light">
    <meta name="supported-color-schemes" content="light">
    <title>Verify your DarkZon email</title>
  </head>
  <body style="margin:0;padding:0;background:#f6f6f4;">
    <!-- preview text shown in the inbox list -->
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">Use this code to verify your email. It expires in 5 minutes.</div>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f6f4;">
      <tr><td align="center" style="padding:32px 16px;">

        <table role="presentation" width="480" cellpadding="0" cellspacing="0"
              style="width:100%;max-width:480px;background:#ffffff;border:1px solid #e4e4df;border-radius:16px;font-family:Arial,Helvetica,sans-serif;">

          <tr><td style="padding:28px 32px 0;">
            <span style="font-size:22px;font-weight:800;letter-spacing:-0.5px;color:#111111;">Dark</span><span style="font-size:22px;font-weight:800;letter-spacing:-0.5px;color:#111111;background:#c6f432;border-radius:6px;padding:1px 7px;margin-left:2px;">Zon</span>
          </td></tr>

          <tr><td style="padding:24px 32px 0;">
            <h1 style="margin:0 0 8px;font-size:24px;line-height:1.25;color:#111111;">Verify your email</h1>
            <p style="margin:0;font-size:15px;line-height:1.6;color:#6b6b66;">Welcome to DarkZon! Use the code below to confirm this email address and finish creating your account.</p>
          </td></tr>

          <tr><td style="padding:24px 32px 0;">
            <p style="margin:0 0 8px;font-size:13px;color:#6b6b66;">Your verification code</p>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
              <tr><td align="center" style="background:#c6f432;border-radius:12px;padding:18px 0;">
                <span style="font-family:'Courier New',Courier,monospace;font-size:38px;font-weight:700;letter-spacing:10px;padding-left:10px;color:#111111;">${code}</span>
              </td></tr>
            </table>
            <p style="margin:12px 0 0;font-size:13px;line-height:1.6;color:#6b6b66;">
              Expires in <strong style="color:#111111;">5 minutes</strong> and works only once.
              <strong style="color:#111111;">Never share it</strong>: DarkZon will never ask you for it.
            </p>
          </td></tr>

          
      <tr><td style="padding:20px 32px 0;">
        <p style="margin:0;font-size:14px;line-height:1.6;color:#6b6b66;">
          If you didn't create a DarkZon account, you can safely ignore this email.
        </p>
      </td></tr>

          <tr><td style="padding:28px 32px 28px;">
            <hr style="border:0;border-top:1px solid #e4e4df;margin:0 0 16px;">
            <p style="margin:0;font-size:12px;line-height:1.6;color:#9a9a94;">
              You received this email because this address was used on DarkZon.
              DarkZon is a portfolio project. &copy; 2026
            </p>
          </td></tr>

        </table>

      </td></tr>
    </table>
  </body>
  </html>`;
};

module.exports = {
  otpLogin,
  otpRegister,
};
