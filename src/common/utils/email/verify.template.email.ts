export const verifyEmail = ({ otp, title }: { otp: string; title: string }): string => {
  return `<!DOCTYPE html>
<html>
  <head>
    <style>
      body {
        background-color: #0f0f0f;
        margin: 0;
        font-family: Arial, sans-serif;
        color: #f1f1f1;
      }

      table {
        border-spacing: 0;
      }

      .container {
        margin: auto;
        padding: 30px;
        background-color: #1a1a1a;
        border: 1px solid #2f2f2f;
        border-radius: 12px;
        max-width: 600px;
        box-shadow: 0 0 20px rgba(0, 128, 96, 0.2);
      }

      .header {
        background: linear-gradient(135deg, #004d40, #00695c);
        text-align: center;
        padding: 30px 20px;
        border-radius: 12px 12px 0 0;
      }

      .header img {
        width: 80px;
        margin-bottom: 10px;
      }

      .header h1 {
        color: #e0f2f1;
        margin: 0;
        font-size: 22px;
      }

      .otp-box {
        display: inline-block;
        background: #00251a;
        padding: 15px 25px;
        font-size: 26px;
        font-weight: bold;
        color: #00e676;
        border-radius: 10px;
        margin: 20px 0;
        letter-spacing: 5px;
        box-shadow: 0 0 10px rgba(0, 230, 118, 0.5);
      }

      .socials {
        text-align: center;
        padding: 15px;
      }

      .socials img {
        width: 36px;
        margin: 0 8px;
        filter: brightness(0) invert(1);
        opacity: 0.8;
        transition: transform 0.3s ease, opacity 0.3s ease;
      }

      .socials img:hover {
        transform: scale(1.1);
        opacity: 1;
      }

      .footer {
        font-size: 12px;
        color: #a7a7a7;
        text-align: center;
        margin-top: 20px;
      }

      p {
        color: #d1d1d1;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <!-- Header -->
      <div class="header">
        <img src="https://cdn-icons-png.flaticon.com/512/942/942751.png" alt="SocialApp Logo"/>
        <h1>${title}</h1>
      </div>

      <!-- OTP -->
      <div style="text-align:center; padding: 20px;">
        <p>Please use the following OTP to continue:</p>
        <div class="otp-box">${otp}</div>
        <p>This code will expire in 10 minutes.</p>
      </div>

      <!-- Social Links -->
      <div class="socials">
        <img src="https://res.cloudinary.com/ddajommsw/image/upload/v1670703402/Group35062_erj5dx.png" alt="Facebook"/>
        <img src="https://res.cloudinary.com/ddajommsw/image/upload/v1670703402/Group35063_zottpo.png" alt="Instagram"/>
        <img src="https://res.cloudinary.com/ddajommsw/image/upload/v1670703402/Group_35064_i8qtfd.png" alt="Twitter"/>
      </div>

      <!-- Footer -->
      <div class="footer">
        © 2025 SocialApp. All rights reserved.
      </div>
    </div>
  </body>
</html>`;
};
