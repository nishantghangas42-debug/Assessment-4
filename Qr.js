const express = require('express');
const QRCode = require('qrcode');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve a simple HTML form
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>QR Code Generator</title>
      <style>
        * { box-sizing: border-box; }
        body {
          font-family: system-ui, -apple-system, sans-serif;
          max-width: 600px;
          margin: 50px auto;
          padding: 20px;
          background: #f5f5f5;
        }
        h1 { color: #333; }
        form {
          background: white;
          padding: 24px;
          border-radius: 8px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        input[type="text"] {
          width: 100%;
          padding: 12px;
          font-size: 16px;
          border: 1px solid #ddd;
          border-radius: 4px;
          margin-bottom: 16px;
        }
        button {
          background: #0066ff;
          color: white;
          border: none;
          padding: 12px 24px;
          font-size: 16px;
          border-radius: 4px;
          cursor: pointer;
        }
        button:hover { background: #0052cc; }
        #qr-result {
          margin-top: 24px;
          text-align: center;
        }
        #qr-result img {
          max-width: 100%;
          border-radius: 8px;
        }
      </style>
    </head>
    <body>
      <h1>QR Code Generator</h1>
      <form id="qr-form">
        <input type="text" id="text-input" name="text" 
               placeholder="Enter URL or text..." required>
        <button type="submit">Generate QR Code</button>
      </form>
      <div id="qr-result"></div>
      
      <script>
        document.getElementById('qr-form').addEventListener('submit', async (e) => {
          e.preventDefault();
          const text = document.getElementById('text-input').value;
          const resultDiv = document.getElementById('qr-result');
          
          resultDiv.innerHTML = '<p>Generating...</p>';
          
          const response = await fetch('/generate?text=' + encodeURIComponent(text));
          if (response.ok) {
            const blob = await response.blob();
            const url = URL.createObjectURL(blob);
            resultDiv.innerHTML = \`
              <img src="\${url}" alt="QR Code">
              <p><a href="\${url}" download="qrcode.png">Download QR Code</a></p>
            \`;
          } else {
            resultDiv.innerHTML = '<p style="color:red;">Error generating QR code</p>';
          }
        });
      </script>
    </body>
    </html>
  `);
});

// API endpoint - returns PNG image
app.get('/generate', async (req, res) => {
  const text = req.query.text;
  
  if (!text) {
    return res.status(400).json({ error: 'Missing "text" query parameter' });
  }
  
  try {
    const qrBuffer = await QRCode.toBuffer(text, {
      width: 400,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#ffffff'
      }
    });
    
    res.set('Content-Type', 'image/png');
    res.send(qrBuffer);
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate QR code' });
  }
});

// API endpoint - returns base64 data URL
app.get('/generate/base64', async (req, res) => {
  const text = req.query.text;
  
  if (!text) {
    return res.status(400).json({ error: 'Missing "text" query parameter' });
  }
  
  try {
    const dataUrl = await QRCode.toDataURL(text, { width: 400 });
    res.json({ dataUrl });
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate QR code' });
  }
});

app.listen(PORT, () => {
  console.log(`QR Code Generator running at http://localhost:${PORT}`);
});