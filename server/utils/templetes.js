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

/* ======================================================================
   Security notices: a device (or all devices) was removed from the account.
   The two functions below share these small helpers.
   ====================================================================== */

// one line of the details box: "Label ........ value"
const detailRow = (label, value) => `
      <tr>
        <td style="padding:4px 0;font-size:13px;color:#6b6b66;width:120px;vertical-align:top;">${label}</td>
        <td style="padding:4px 0;font-size:13px;color:#111111;font-weight:600;vertical-align:top;">${escapeHtml(value)}</td>
      </tr>`;

// the page around the content (same look as the OTP emails)
const securityEmail = ({ title, preheader, heading, intro, code, rows }) => `
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="light">
    <meta name="supported-color-schemes" content="light">
    <title>${escapeHtml(title)}</title>
  </head>
  <body style="margin:0;padding:0;background:#f6f6f4;">
    <!-- preview text shown in the inbox list -->
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${escapeHtml(preheader)}</div>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f6f4;">
      <tr><td align="center" style="padding:32px 16px;">

        <table role="presentation" width="480" cellpadding="0" cellspacing="0"
              style="width:100%;max-width:480px;background:#ffffff;border:1px solid #e4e4df;border-radius:16px;font-family:Arial,Helvetica,sans-serif;">

          <tr><td style="padding:28px 32px 0;">
            <span style="font-size:22px;font-weight:800;letter-spacing:-0.5px;color:#111111;">Dark</span><span style="font-size:22px;font-weight:800;letter-spacing:-0.5px;color:#111111;background:#c6f432;border-radius:6px;padding:1px 7px;margin-left:2px;">Zon</span>
          </td></tr>

          <tr><td style="padding:24px 32px 0;">
            <h1 style="margin:0 0 8px;font-size:24px;line-height:1.25;color:#111111;">${escapeHtml(heading)}</h1>
            <p style="margin:0;font-size:15px;line-height:1.6;color:#6b6b66;">${escapeHtml(intro)}</p>
          </td></tr>

          <tr><td style="padding:24px 32px 0;">
            <p style="margin:0 0 8px;font-size:13px;color:#6b6b66;">Your verification code</p>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
              <tr><td align="center" style="background:#c6f432;border-radius:12px;padding:18px 0;">
                <span style="font-family:'Courier New',Courier,monospace;font-size:38px;font-weight:700;letter-spacing:10px;padding-left:10px;color:#111111;">${escapeHtml(code)}</span>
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
                <p style="margin:0 0 8px;font-size:13px;font-weight:700;color:#111111;">Details</p>
                <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
                  ${rows.join("")}
                </table>
              </td></tr>
            </table>
          </td></tr>

          <tr><td style="padding:16px 32px 0;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fee2e2;border:1px solid #fecaca;border-radius:12px;">
              <tr><td style="padding:14px 18px;">
                <p style="margin:0;font-size:14px;line-height:1.6;color:#991b1b;">
                  <strong>Wasn't you?</strong> Someone may have access to your account.
                  Change your password right away and check your linked devices.
                </p>
              </td></tr>
            </table>
          </td></tr>

          <tr><td style="padding:28px 32px 28px;">
            <hr style="border:0;border-top:1px solid #e4e4df;margin:0 0 16px;">
            <p style="margin:0;font-size:12px;line-height:1.6;color:#9a9a94;">
              You received this email because this address is used on DarkZon.
              DarkZon is a portfolio project. &copy; 2026
            </p>
          </td></tr>

        </table>

      </td></tr>
    </table>
  </body>
  </html>`;

/**
 * One device was removed from the linked devices.
 *   removedDevice : the device that was removed, e.g. "Chrome on Windows"
 *   device, ip    : where the removal was done from (the browser and IP address of the request)
 *   time          : when it happened
 */
const otpUnlinkDevice = (
  code,
  {
    removedDevice,
    device = "Unknown device",
    ip = "Unknown",
    time = new Date().toUTCString(),
  } = {},
) =>
  securityEmail({
    title: "Confirm removing a device from your DarkZon account",
    preheader:
      "Use this code to confirm removing a linked device. It expires in 5 minutes.",
    heading: "Confirm device removal",
    intro:
      "Use the verification code below to remove this device from your linked devices.",
    code,
    rows: [
      ...(removedDevice ? [detailRow("Device to remove", removedDevice)] : []),
      detailRow("Requested from", device),
      detailRow("IP address", ip),
      detailRow("Time", time),
    ],
  });

const otpUnlinkAllDevices = (
  code,
  {
    count,
    device = "Unknown device",
    ip = "Unknown",
    time = new Date().toUTCString(),
  } = {},
) =>
  securityEmail({
    title: "Confirm removing all devices from your DarkZon account",
    preheader:
      "Use this code to unlink all devices from your account. It expires in 5 minutes.",
    heading: "Confirm unlink all devices",
    intro:
      "Use the verification code below to remove all linked devices and sign out everywhere.",
    code,
    rows: [
      detailRow(
        "Devices",
        count == null
          ? "All linked devices"
          : `${count} ${Number(count) === 1 ? "device" : "devices"}`,
      ),
      detailRow("Requested from", device),
      detailRow("IP address", ip),
      detailRow("Time", time),
    ],
  });

const otpChangePassword = (
  code,
  {
    device = "Unknown device",
    ip = "Unknown",
    time = new Date().toUTCString(),
  } = {},
) =>
  securityEmail({
    title: "Confirm your DarkZon password change",
    preheader:
      "Use this code to confirm changing your password. It expires in 5 minutes.",
    heading: "Confirm password change",
    intro:
      "Use the verification code below to confirm changing your DarkZon account password.",
    code,
    rows: [
      detailRow("Requested from", device),
      detailRow("IP address", ip),
      detailRow("Time", time),
    ],
  });

const otpForgotPassword = (
  code,
  {
    device = "Unknown device",
    ip = "Unknown",
    time = new Date().toUTCString(),
  } = {},
) =>
  securityEmail({
    title: "Reset your DarkZon password",
    preheader:
      "Use this code to reset your DarkZon password. It expires in 5 minutes.",
    heading: "Reset your password",
    intro:
      "We received a request to reset your DarkZon password. Use the verification code below to continue.",
    code,
    rows: [
      detailRow("Requested from", device),
      detailRow("IP address", ip),
      detailRow("Time", time),
    ],
  });

module.exports = {
  otpLogin,
  otpRegister,
  otpUnlinkDevice,
  otpUnlinkAllDevices,
  otpChangePassword,
  otpForgotPassword,
};
