#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLEUtils.h>
#include <BLE2902.h>

#define SERVICE_UUID        "12345678-1234-1234-1234-123456789abc"
#define CHARACTERISTIC_UUID "12345678-1234-1234-1234-123456789abd"

BLEServer* pServer = NULL;
BLECharacteristic* pCharacteristic = NULL;

String messageBuffer = "";
uint8_t expectedTotalChunks = 0;
uint8_t receivedChunks = 0;

// Callback for writes to characteristic
class MyCallbacks: public BLECharacteristicCallbacks {
    void onWrite(BLECharacteristic *pCharacteristic) {
        std::string rxValue = pCharacteristic->getValue();
        
        if (rxValue.length() >= 2) {
            uint8_t chunkId = rxValue[0];
            uint8_t totalChunks = rxValue[1];
            
            if (chunkId == 255) {
                // End of message
                if (messageBuffer.length() > 0) {
                    Serial.println("=== FULL MESSAGE RECEIVED ===");
                    Serial.println(messageBuffer);
                    Serial.println("=============================");
                }
                // Reset buffer
                messageBuffer = "";
                expectedTotalChunks = 0;
                receivedChunks = 0;
            } else {
                // Data chunk
                if (expectedTotalChunks == 0 || expectedTotalChunks != totalChunks) {
                    expectedTotalChunks = totalChunks;
                    messageBuffer = "";
                    receivedChunks = 0;
                }
                
                // Extract data (bytes 2-19)
                for (size_t i = 2; i < rxValue.length() && i < 20; i++) {
                    char c = rxValue[i];
                    if (c != 0) {  // Stop at null padding
                        messageBuffer += c;
                    }
                }
                
                receivedChunks++;
                Serial.printf("Chunk %d/%d received. Buffer: %d chars\n", 
                             chunkId + 1, expectedTotalChunks, messageBuffer.length());
            }
        }
    }
};

void setup() {
    Serial.begin(115200);
    Serial.println("Starting BLE LED Display Server...");
    
    // BLE setup
    BLEDevice::init("ESP32-LED-Display");
    pServer = BLEDevice::createServer();
    
    BLEService *pService = pServer->createService(SERVICE_UUID);
    
    pCharacteristic = pService->createCharacteristic(
                        CHARACTERISTIC_UUID,
                        BLECharacteristic::PROPERTY_READ |
                        BLECharacteristic::PROPERTY_WRITE |
                        BLECharacteristic::PROPERTY_NOTIFY
                      );
    
    pCharacteristic->addDescriptor(new BLE2902());
    pCharacteristic->setCallbacks(new MyCallbacks());
    
    pService->start();
    
    // Start advertising
    BLEAdvertising *pAdvertising = BLEDevice::getAdvertising();
    pAdvertising->addServiceUUID(SERVICE_UUID);
    pAdvertising->setScanResponse(false);
    pAdvertising->setMinPreferred(0x0);
    BLEDevice::startAdvertising();
    
    Serial.println("BLE Server started. Advertising as 'ESP32-LED-Display'");
    Serial.println("Waiting for connections...");
}

void loop() {
    delay(1000);
    // Print connection status
    if (pServer->getConnectedCount() > 0) {
        Serial.println("Client connected");
    }
}
