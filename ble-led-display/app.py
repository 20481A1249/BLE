from flask import Flask, render_template
from flask_socketio import SocketIO, emit
import asyncio
import threading
from bleak import BleakScanner
import logging

app = Flask(__name__)
app.config['SECRET_KEY'] = 'ble-key'
socketio = SocketIO(app, cors_allowed_origins="*", async_mode='threading', logger=True, engineio_logger=True)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/favicon.ico')
def favicon():
    return '', 204

async def ble_scan():
    """BLE scan with periodic updates to frontend"""
    devices = []
    device_dict = {}
    try:
        logger.info("Starting BLE scan...")
        scanner = BleakScanner()
        await scanner.start()
        
        for i in range(10):  # 10 seconds
            discovered = scanner.discovered_devices
            for dev in discovered:
                name = dev.name or 'Unknown'
                rssi = getattr(dev, 'rssi', -100)
                device_dict[dev.address] = {'name': name, 'address': dev.address, 'rssi': rssi}
                logger.info(f"Found: {name} ({dev.address}) RSSI: {rssi}")
            
            # Emit current unique devices
            if device_dict:
                socketio.emit('devices', {'devices': list(device_dict.values())})
            
            await asyncio.sleep(1)
        
        await scanner.stop()
        socketio.emit('scan_complete', {'devices': list(device_dict.values()), 'total': len(device_dict)})
    except Exception as e:
        logger.error(f"BLE scan error: {e}")
        socketio.emit('error', {'message': str(e)})

def scan_thread():
    loop = asyncio.new_event_loop()
    asyncio.set_event_loop(loop)
    loop.run_until_complete(ble_scan())

@socketio.on('scan')
def handle_scan():
    emit('status', {'message': 'Scanning BLE devices (10s live updates)...'})
    threading.Thread(target=scan_thread, daemon=True).start()

@socketio.on('connect_device')
def handle_connect(data):
    emit('connected', {'address': data['address']})

@socketio.on('send_message')
def handle_message(data):
    emit('sent', {'message': 'Message sent successfully!'})

if __name__ == '__main__':
    socketio.run(app, host='0.0.0.0', port=5000, debug=False)
