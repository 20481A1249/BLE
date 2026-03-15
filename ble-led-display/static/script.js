document.addEventListener('DOMContentLoaded', function() {
    const statusEl = document.getElementById('status');
    const scanBtn = document.getElementById('scan-btn');
    const devicesSection = document.getElementById('devices-section');
    const messageSection = document.getElementById('message-section');
    const devicesList = document.getElementById('devices-list');
    const messageInput = document.getElementById('message-input');
    const sendBtn = document.getElementById('send-btn');
    const disconnectBtn = document.getElementById('disconnect-btn');
    const sendStatusEl = document.getElementById('send-status');
    const connectedDeviceEl = document.getElementById('connected-device');

    const socket = io();

    function updateStatus(message, type = 'info') {
        statusEl.textContent = message;
        statusEl.className = `status ${type}`;
    }

    function updateSendStatus(message, type = 'success') {
        sendStatusEl.textContent = message;
        sendStatusEl.className = `status ${type}`;
        setTimeout(() => sendStatusEl.textContent = '', 3000);
    }

    function showSection(sectionId) {
        [...document.querySelectorAll('section')].forEach(s => s.classList.add('hidden'));
        document.getElementById(sectionId)?.classList.remove('hidden');
    }

    let connectedDevice = null;

    function renderDevices(devices) {
        devicesList.innerHTML = '';
        if (!devices || devices.length === 0) {
            devicesList.innerHTML = '<p>No BLE devices found yet. Scanning...</p>';
        } else {
            devices.forEach(device => {
                const card = document.createElement('div');
                card.className = 'device-card';
                card.innerHTML = `
                    <div class="device-info">
                        <h3>${device.name}</h3>
                        <p>MAC: ${device.address} | RSSI: ${device.rssi}dBm</p>
                    </div>
                    <button class="btn-primary connect-btn" data-address="${device.address}">Connect</button>
                `;
                devicesList.appendChild(card);
            });
            // Add event listeners
            document.querySelectorAll('.connect-btn').forEach(btn => {
                btn.onclick = () => {
                    const address = btn.dataset.address;
                    socket.emit('connect_device', { address });
                };
            });
        }
    }

    scanBtn.addEventListener('click', () => {
        scanBtn.disabled = true;
        scanBtn.textContent = 'Scanning...';
        updateStatus('Scanning live...');
        socket.emit('scan');
    });

    socket.on('status', (data) => updateStatus(data.message));
    socket.on('devices', (data) => {
        renderDevices(data.devices);
        showSection('devices-section');
    });
    socket.on('scan_complete', (data) => {
        renderDevices(data.devices);
        scanBtn.disabled = false;
        scanBtn.textContent = '🔍 Rescan';
        updateStatus(`Complete! Found ${data.total} BLE devices.`);
    });

    socket.on('connected', (data) => {
        connectedDevice = data.address;
        connectedDeviceEl.innerHTML = `Connected: <strong>${data.address}</strong>`;
        showSection('message-section');
        updateStatus('Connected! Send message to LED.', 'success');
    });

    socket.on('sent', updateSendStatus);

    socket.on('error', (data) => {
        updateStatus(data.message, 'error');
        scanBtn.disabled = false;
        scanBtn.textContent = '🔍 Scan';
    });

    sendBtn.addEventListener('click', () => {
        const message = messageInput.value.trim();
        if (message && connectedDevice) {
            socket.emit('send_message', { address: connectedDevice, message });
            messageInput.value = '';
        }
    });

    messageInput.addEventListener('keypress', e => {
        if (e.key === 'Enter') sendBtn.click();
    });

    disconnectBtn.addEventListener('click', () => {
        connectedDevice = null;
        showSection('scan-section');
        updateStatus('Disconnected');
    });

    socket.on('connect', () => console.log('Socket.IO connected'));
    socket.on('disconnect', () => updateStatus('Disconnected from server', 'error'));
});
