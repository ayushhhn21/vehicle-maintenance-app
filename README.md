🚗 Vehicle Predictive Maintenance

A mobile app built with React Native (Expo) that helps vehicle owners track service history and predicts when each component will need maintenance, using a rule-based engine. No ML service or backend is required, and all data is stored on the device.

React Native project: Vehicle Predictive Maintenance

✨ Features
Garage management: add, view, edit and delete multiple vehicles
Service history: log, edit and delete service records (type, date, odometer, cost, garage, notes)
Coming Soon : Predictive maintenance, predicted due date and remaining life for 8 key components
Health dashboard: overall health score per vehicle and a status for each component (Healthy / Due soon / Overdue)
Smart usage tracking: daily distance is calculated from your odometer readings
Driving-condition adjustment: city and severe driving shorten service intervals
Offline first: works without internet, with data saved locally using AsyncStorage
Input validation on all forms
🧰 Tech Stack
Area	Technology
Framework	React Native with Expo
Navigation	React Navigation (Native Stack)
State management	React Context API
Storage	AsyncStorage (on-device)
Prediction	Custom rule-based engine (src/predict.js)
📁 Project Structure
VehicleMaintenance/
├── App.js                         # Navigation + providers
└── src/
    ├── constants.js               # Components, service intervals, driving conditions
    ├── theme.js                   # Colors and status helpers
    ├── predict.js                 # Prediction engine
    ├── context/
    │   └── DataContext.js         # CRUD operations + AsyncStorage persistence
    ├── components/
    │   ├── UI.js                  # Button, Field, Chips, Card, ProgressBar
    │   └── HealthCard.js          # Component health card
    └── screens/
        ├── VehicleListScreen.js   # Garage (list of vehicles)
        ├── VehicleFormScreen.js   # Add / edit vehicle
        ├── VehicleDetailScreen.js # Predictions + service history
        └── RecordFormScreen.js    # Add / edit service record
🚀 Getting Started
Prerequisites
Node.js (LTS version)
The Expo Go app on your phone (Android / iOS), or an Android emulator / iOS simulator
Installation
bash
# 1. Clone the repository
git clone (https://github.com/ayushhhn21/vehicle-maintenance-app.git).git
cd <vehicle-maintenance-app>/VehicleMaintenance

# 2. Install dependencies
npm install

# 3. Start the development server
npx expo start

Then scan the QR code with Expo Go. If your phone and computer are on different networks, use:

bash
npx expo start --tunnel

Press a to open on an Android emulator or i for an iOS simulator.

Starting from scratch instead? Create a blank Expo app and install the libraries:

bash
npx create-expo-app@latest VehicleMaintenance --template blank
cd VehicleMaintenance
npx expo install @react-native-async-storage/async-storage @react-navigation/native @react-navigation/native-stack react-native-screens react-native-safe-area-context

Then copy App.js and the src/ folder into the project.

📱 How to Use
Add a vehicle: tap + Add vehicle and enter its name, current odometer, typical daily distance and driving conditions.
Open the vehicle to see the health score and the predicted maintenance for each component.
Log a service: tap a component card (or + Add service record) and save the details. The prediction resets for that component.
Keep the odometer updated with Update odometer. The more readings you add, the more accurate the predictions become.
Edit or delete vehicles and service records at any time.
🔧 CRUD Operations
Entity	Create	Read	Update	Delete
Vehicle	Add vehicle	Garage list and detail screen	Edit vehicle, update odometer	Delete vehicle (also removes its records)
Service record	Add service record	Service history list	Edit record	Delete record
🧠 How the Prediction Works

The engine in src/predict.js uses transparent rules instead of machine learning:

Service intervals: each component has a distance interval (km) and a time interval (days).
Component	Interval
Engine oil & filter	5,000 km / 6 months
Tire rotation	10,000 km / 6 months
Brake pads	30,000 km / 2 years
Air filter	15,000 km / 1 year
Spark plugs	40,000 km / 3 years
Coolant	40,000 km / 2 years
Transmission fluid	50,000 km / 3 years
Battery	60,000 km / 3 years
Driving-condition factor: the distance interval is multiplied by a factor: highway 1.1×, mixed 1.0×, city 0.85×, severe 0.7×.
Health score: used life = max(km since last service ÷ interval km, days since last service ÷ interval days) health % = (1 − used life) × 100
Daily distance: calculated as the slope of a least-squares regression line through odometer readings over time. Until at least 7 days of data exist, the user's own estimate is used.
Predicted due date: days left = min(days left by time, km left ÷ daily distance) The component is Overdue if days left ≤ 0, Due soon if health is below 25% or due within 14 days, and otherwise Healthy.
🔮 Future Improvements
Push notifications and reminders for upcoming services
Cloud sync and user accounts
Per-model service schedules from manufacturer data
Charts for cost and mileage over time
Export service history as PDF or CSV
Photo attachments for receipts
📄 License

Screenshots : 
Login Screen :
![image alt] (https://github.com/ayushhhn21/vehicle-maintenance-app/blob/4a02d77c4561de559e48a0cb1e6fcb64757f8419/Login-Screen.jpeg)
Home Screen :
![image alt] (https://github.com/ayushhhn21/vehicle-maintenance-app/blob/365587fb953be581ef603e24244874c5e9146cda/Home-screen.jpeg)
Vehicle dashboard 1 :
![image alt] (https://github.com/ayushhhn21/vehicle-maintenance-app/blob/e6b1f73a01ab1a6edea6c06da9538e66cd054fef/Vehicle_Dashboard.jpeg)
Vehicle Dashboard 2 :
![image alt] (https://github.com/ayushhhn21/vehicle-maintenance-app/blob/e6b1f73a01ab1a6edea6c06da9538e66cd054fef/Vehicle_Dashboard2.jpeg)
Health Screen : 
![image alt] (https://github.com/ayushhhn21/vehicle-maintenance-app/blob/e6b1f73a01ab1a6edea6c06da9538e66cd054fef/Health-screen.jpeg)

This project is for educational purposes.

👤 Author

Your Name GitHub: @ayushhhn21
