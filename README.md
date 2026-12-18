# Handheld GPS Simulator

A browser prototype for an offline handheld GPS interface designed around a small display and five buttons. Open `index.html` in a browser to run the simulator. It works offline without a build step.

- Use the left and right buttons to cycle through navigation, position, compass, waypoint selection, and waypoint capture.
- Walk in simulated 50-meter steps and change heading in 45-degree increments. The display updates distance and bearing to the selected waypoint.
- Save the current simulated position as a waypoint and select it as a destination. Reset restores the starting position and waypoint list.

The interface uses HTML, CSS, and vanilla JavaScript. It uses synthetic coordinates and does not request device location. Waypoints are held in memory for the current session. The original ESP32-S3 project was a hardware concept. This repository contains the browser interface prototype.
