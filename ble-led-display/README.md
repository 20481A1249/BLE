# 🪟 BLE LED Display Controller

Complete web application to send text messages to ESP32 BLE display boards.

## Features
- 🔍 Auto-scan nearby BLE devices
- 📱 Modern responsive web interface
- 🔗 Click-to-connect device selection
- 📤 Chunked message sending (BLE MTU compatible)
- 🛠️ ESP32 firmware included

## Project Structure
```
ble-led-display/
├── app.py              # Flask + Bleak backend
├── requirements.txt    # Dependencies
├── templates/index.html # Main UI
├── static/             # CSS + JS
├── esp32/ble_display.ino # ESP32 firmware
├── README.md          # 📄 You're reading it!
└── TODO.md            # Progress tracker
```

## Quick Start

### 1. Backend Setup (Windows)
```powershell
cd ble-led-display
pip install -r requirements.txt
python app.py
```
**Or one-liner:**
```powershell
cd ble-led-display; pip install -r requirements.txt; python app.py
```
- Open http://localhost:5000
- **Note**: Windows Bluetooth must be enabled

### 2. ESP32 Setup
1. Open `esp32/ble_display.ino` in Arduino IDE
2. Select ESP32 board + COM port
3. Install ESP32 board package if needed
4. Upload firmware
5. Open Serial Monitor (115200 baud) to see messages

### 3. Usage
1. **Install deps first**: `pip install -r requirements.txt`
2. Run: `python app.py`
3. Open `http://localhost:5000`
4. Click **"Scan for Devices"** → Find "ESP32-LED-Display" 
5. Click **Connect** → Enable message input
6. Type → **Send** → Check ESP32 Serial Monitor!

## BLE Protocol
```
Chunk: [chunk_id:1B][total_chunks:1B][data:18B]
End:   [255][total][\0*18]
```
- 20-byte packets
- ESP32 reconstructs & prints on end marker

## Troubleshooting
- **Socket.IO connection refused (localhost:5000)**: 
  - Server not running → `cd ble-led-display && python app.py`
  - Open **http://localhost:5000/** (not file://index.html directly)
  - Browser cache → Hard refresh (Ctrl+F5)
- **No devices**: ESP32 powered? BLE advertising?
- **Connect fails**: Windows Bluetooth on? Try restart
- **Bleak errors**: `pip install --upgrade bleak`
- **Long messages**: Auto-chunked!

## Tech Stack
- **Backend**: Flask 3.0 + Flask-SocketIO + Bleak 0.22
- **Frontend**: Vanilla HTML/CSS/JS + Socket.IO
- **Firmware**: ESP32 Arduino BLE Server

**Ready to display! 🚀**
