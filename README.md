# root-cause

An ESP32 sensor rig on one outdoor radish, with Claude agents that read soil, temperature and the forecast and email you only when the plant needs action.

> **Work in progress.** The software is live and the rig is set up outside, and the seeds went in on December 6, 2026.

## [▶ Live Dashboard](https://script.google.com/macros/s/AKfycbx87wgBGKjBVAz4Uc2H4hLzqI2A1MCnMBKmojhJhEQtthP3l5ge9Ou7GQwwO7SQyPo8/exec)

[Raw sensor data (Google Sheet)](https://docs.google.com/spreadsheets/d/13xQsMNJueMaNgMNqg7iakAz_-P6kCFDYvVGv3BodOFQ/edit?usp=sharing)

## Parts

| # | Part | Picture | Link |
|---|---|---|---|
| 1 | Espressif ESP32-DevKitC dev board | <img src="photos/parts/01-esp32-devkitc.jpg" alt="Espressif ESP32-DevKitC dev board" width="200"> | [Amazon](https://www.amazon.com/dp/B087TNPQCV) |
| 2 | DIYables capacitive soil moisture sensor, TLC555 timer | <img src="photos/parts/02-soil-moisture-sensor-tlc555.jpg" alt="DIYables capacitive soil moisture sensor" width="200"> | [Amazon](https://www.amazon.com/dp/B0F5NW8TJS) |
| 3 | SHILLEHTEK GY-302 BH1750 light sensor, pre-soldered | <img src="photos/parts/03-bh1750-presoldered.jpg" alt="SHILLEHTEK GY-302 BH1750 light sensor" width="200"> | [Amazon](https://www.amazon.com/dp/B0CN55S7Z9) |
| 4 | DS18B20 waterproof temperature probe | <img src="photos/parts/04-ds18b20-temp-probe.jpg" alt="DS18B20 waterproof temperature probe" width="200"> | [Amazon](https://www.amazon.com/dp/B07V2KS43L) |
| 5 | Chanzon 4.7kΩ resistors | <img src="photos/parts/05-resistors-4k7.jpg" alt="Chanzon 4.7kΩ resistors" width="200"> | [Amazon](https://www.amazon.com/dp/B08QRZRRGB) |
| 6 | ELEGOO 400-point breadboard kit | <img src="photos/parts/06-breadboard-400.jpg" alt="ELEGOO 400-point breadboard kit" width="200"> | [Amazon](https://www.amazon.com/dp/B0CYPVMK9J) |
| 7 | ELEGOO 120-pc Dupont wire kit | <img src="photos/parts/07-dupont-wires.jpg" alt="ELEGOO 120-pc Dupont wire kit" width="200"> | [Amazon](https://www.amazon.com/dp/B01EV70C78) |
| 8 | Zulkit IP65 clear-lid junction box, 150x100x70mm, 2 cable glands | <img src="photos/parts/08-enclosure-ip65.jpg" alt="Zulkit IP65 clear-lid junction box" width="200"> | [Amazon](https://www.amazon.com/dp/B07RPNWD47) |
| 9 | SOHLER 5g silica gel packs | <img src="photos/parts/09-silica-gel.jpg" alt="SOHLER 5g silica gel packs" width="200"> | [Amazon](https://www.amazon.com/dp/B08SBZWXC5) |
| 10 | Amazon Basics USB-A to micro-USB cable | <img src="photos/parts/10-cable-usb-a-micro.jpg" alt="Amazon Basics USB-A to micro-USB cable" width="200"> | [Amazon](https://www.amazon.com/dp/B0711PVX6Z) |
| 11 | Cable Matters braided USB-C to micro-USB cable, 6.6 ft | <img src="photos/parts/11-cable-usb-c-micro.jpg" alt="Cable Matters braided USB-C to micro-USB cable" width="200"> | [Amazon](https://www.amazon.com/dp/B00UUBRYS0) |
| 12 | Aleric step drill bit set | <img src="photos/parts/12-step-drill-bits.jpg" alt="Aleric step drill bit set" width="200"> | [Amazon](https://www.amazon.com/dp/B08Y96Z669) |
| 13 | GE Advanced Silicone, clear | <img src="photos/parts/13-silicone-sealant.jpg" alt="GE Advanced Silicone, clear" width="200"> | [Amazon](https://www.amazon.com/dp/B0H2G56HNK) |
| 14 | 5V USB wall power brick | <img src="photos/parts/14-usb-power-brick.jpg" alt="5V USB wall power brick" width="200"> | [Amazon](https://www.amazon.com/dp/B0HDCGSXR4) |
| 15 | Stover organic Cherry Belle radish seeds | <img src="photos/parts/15-radish-seeds.jpg" alt="Stover organic Cherry Belle radish seeds" width="200"> | Home Depot |
| 16 | Miracle-Gro Potting Mix, 25 qt | <img src="photos/parts/16-potting-mix.jpg" alt="Miracle-Gro Potting Mix" width="200"> | [Home Depot](https://www.homedepot.com/p/Miracle-Gro-Potting-Mix-Soil-25-qt-For-Container-Plants-Flowers-Vegetables-Shrubs-Feeds-up-to-6-Months-72781431/206457033) |

Product names and logos in the photos belong to their owners.

## Wiring

![Breadboard wiring for the ESP32, BH1750 light sensor, soil moisture sensor and DS18B20 probe](diagrams/breadboard-wiring.svg)

Every hole along a + or − strip is the same connection, so the row a power wire sits in doesn't matter. The 4.7kΩ resistor pulls the probe's data line up to 3.3 V, which the DS18B20 needs to send readings.

<img src="photos/build/wired-sensors.jpg" alt="The ESP32, breadboard, soil moisture sensor, BH1750 light sensor and DS18B20 probe wired together" width="600">

Serial Monitor output from the sensor test. Soil raw drops when the sensor is gripped, lux drops when the light sensor is covered, and temperature rises when the probe is held:

```
soil raw=3184 (0%)  lux=34.1  temp=20.6C
soil raw=2373 (34%)  lux=30.5  temp=20.6C
soil raw=3213 (0%)  lux=14.4  temp=22.1C
soil raw=3205 (0%)  lux=1.8  temp=24.2C
soil raw=3205 (0%)  lux=39.5  temp=23.8C
```

## Calibration

The silicone coating can shift the soil sensor's readings, so it was calibrated after the silicone cured:

1. Set the reading interval to 10 seconds and uploaded the sketch.
2. Held the sensor in open air and watched the raw soil value in the Serial Monitor until it settled. That's 0%.
3. Stood the sensor in a cup of water up to its white line and waited about a minute for it to settle. That's 100%.
4. Put both values in the sketch, set the interval back to 15 minutes and uploaded again.

| Point | Raw reading |
|---|---|
| Dry air (0%) | 3200 |
| Water to the white line (100%) | 930 |

These are `SOIL_DRY_RAW` and `SOIL_WET_RAW` in `sensor_logger.ino`.

## Planter

A foam box with a drain hole in each corner, filled 8 in deep.

<img src="photos/build/planter-inside.jpg" alt="Inside of the empty foam planter with arrows to the four corner drain holes" width="300">

How the sensors and box sit outside, and where the seeds go. Each cable leaves the box through its own drilled hole. Silicone seals all 4 holes, the light sensor, and the soil sensor above its white line.

![Side view of the planter with the soil sensor sealed above its white line, seeds 2 inches to the side, the sealed light sensor on a short stake, the temperature probe pushed into the soil, the box on a board resting on bricks, and each cable entering the box through its own sealed hole](diagrams/planter-setup.svg)

## Outdoor setup

On December 6, 2026 the rig went outside:

1. Put a silica gel pack in the box to soak up moisture and closed the lid.
2. Set the box on a board resting on bricks beside the planter.
3. Pushed the soil sensor into the soil up to its white line.
4. Mounted the light sensor on a short stake and fastened the temperature probe to a taller stake above the soil.
5. Ran the power cable to the power brick and plugged it in.
6. Took the first reading at 5:37 pm: soil 17% and 14.5°C. The light read 176 lux because a work light was on.
7. Watered slowly until water drained out the bottom.
8. Sowed the radish seeds on top of the soil, without covering them.

The planter on the left is my mom's, with no sensors. Both were watered and sown the same way.

<img src="photos/build/setup-outside.jpg" alt="The sensor box on a board resting on bricks beside the planter, with the soil sensor in the soil, the light sensor on a short stake, the temperature probe on a taller stake and the power cable running to the power brick" width="400">

*The rig set up outside before watering. The box sits on a board resting on bricks beside the planter, the soil sensor is in up to its white line, the light sensor is on the short stake at left, and the temperature probe is on the tall stake at right.*

<img src="photos/build/first-watering.jpg" alt="Watering the sensor planter for the first time, with the sensor box in front" width="400">

*The first watering of my planter, done slowly until water came out the bottom.*

<img src="photos/build/watering-second-planter.jpg" alt="Watering my mom's planter, which has no sensors" width="400">

*My mom's planter getting the same watering. It has no sensors.*

<img src="photos/build/drainage.jpg" alt="Water draining out under the planters onto the patio" width="400">

*Water draining out the bottom of both planters, which means the soil is fully soaked.*

<img src="photos/build/day-0.jpg" alt="Both planters from above on day 0, with the seeds sown on top of the soil" width="400">

*Day 0, seen from above. My mom's planter is on the left and mine, with the sensors, is on the right. The seeds sit on top of the soil.*

## Day 1

<img src="photos/grow/day-1-no-reading-email.jpg" alt="Agent email on December 6: no sensor reading for 110 minutes, check the ESP32's power and Wi-Fi" width="400">

*December 6: no sensor reading for 110 minutes. The ESP32 was still on.*

<img src="photos/grow/day-1-shade-email.jpg" alt="Agent email on December 7 at 12:38 pm asking for shade at 33°C and 50,901 lux" width="400">

*December 7, 12:38 pm: shade the plant to reduce bolting risk. A false alarm. The temperature probe was in direct sun (50,901 lux), so it read 33°C, much hotter than the air. The plant stayed where it was.*

<img src="photos/grow/day-1.jpg" alt="Both planters from above on day 1, with a tape-wrapped plastic cup over the temperature probe" width="400">

*Day 1, seen from above. After the shade email, I put a plastic cup over the temperature probe and wrapped it in brown tape so the sun can't heat the probe directly.*

## Day 2

<img src="photos/grow/day-2-shade-email.jpg" alt="Agent email on December 8 at 12:38 pm asking for shade at 47°C and 50,215 lux" width="400">

*December 8, 12:38 pm: shade the plant, 47°C. Another false alarm, and worse than day 1. The brown tape soaked up the sun and the sealed cup trapped the heat around the probe.*

<img src="photos/grow/day-2.jpg" alt="Both planters from above on day 2, with an upside-down white paper cup over the temperature probe" width="400">

*Day 2, seen from above. I took off the taped plastic cup and put an upside-down white paper cup over the probe, with holes in the sides near the closed end. Air comes in the open bottom and leaves through the holes.*

## Day 3

<img src="photos/grow/day-3-report-email.jpg" alt="Daily report email on December 9 at 8:24 am: soil 75%, temperature now 6.5°C with a 24-hour high of 47.8°C, and the forecast for the next 3 days" width="400">

*December 9, 8:24 am: the daily report. Its 47.8°C high came from the December 8 midday reading, before the paper cup went on.*

<img src="photos/grow/day-3-shade-email.jpg" alt="Agent email on December 9 at 12:38 pm asking for shade at 31.7°C and 49,080 lux" width="400">

*December 9, 12:38 pm: shade the plant, 31.7°C. The paper cup was on the probe. The forecast high was 21.5°C.*

<img src="photos/grow/day-3-probe-in-soil.jpg" alt="Both planters from above on the evening of day 3, with the temperature probe pushed into the soil and no cup or stake" width="400">

*Day 3, evening. I took off the cup and stake and pushed the temperature probe into the soil, so the sun can't heat it.*

## Day 4

<img src="photos/grow/day-4-report-email.jpg" alt="Daily report email on December 10: soil 74%, soil temperature now 9.6°C with a 24-hour high of 41.8°C, forecast unavailable" width="400">

*December 10: the daily report. Its 41.8°C high came from December 9, before the probe went into the soil. The forecast didn't load.*

<img src="photos/grow/day-4.jpg" alt="Both planters from above on the evening of day 4, with the temperature probe in the soil" width="400">

*Day 4, evening, seen from above.*

## Day 5

<img src="photos/grow/day-5-report-email.jpg" alt="Daily report email on December 11 at 8:29 am: soil 74%, soil temperature 9.6 to 19.3°C, light 12.7 mol/m² a day, no agent emails" width="400">

*December 11, 8:29 am: the daily report. The first full day with the probe in the soil: the soil stayed between 9.6°C and 19.3°C, and no agent emails went out. The forecast didn't load again.*

<img src="photos/grow/day-5.jpg" alt="Both planters from above on day 5, with no sprouts visible yet" width="400">

*Day 5, seen from above. No sprouts visible yet.*

## Day 6

<img src="photos/grow/day-6-report-email.jpg" alt="Daily report email on December 12: soil 77% with a low of 70%, soil temperature 7.7 to 20.4°C, light 12.4 mol/m² a day, no agent emails" width="400">

*December 12: the daily report. The soil dipped to 70%, the bottom of the germination target, and the soil temperature fell to 7.7°C. No agent emails went out. The forecast didn't load again.*

<img src="photos/grow/day-6.jpg" alt="Both planters from above on day 6, with no sprouts visible yet" width="400">

*Day 6, seen from above. No sprouts visible yet.*

## Day 7

<img src="photos/grow/day-7-report-email.jpg" alt="Daily report email on December 13: soil 75% with a low of 70%, soil temperature 6 to 17.9°C, light 12.7 mol/m² a day, no agent emails" width="400">

*December 13: the daily report. The soil stayed between 70% and 77%, inside the germination target, and the soil temperature fell to 6°C overnight. No agent emails went out. The forecast didn't load.*

<img src="photos/grow/day-7.jpg" alt="Both planters from above on the evening of day 7, with the first small sprouts in the sensor planter" width="400">

*Day 7, evening, seen from above. The first small sprouts are showing in the sensor planter.*

## Day 8

<img src="photos/grow/day-8-report-email.jpg" alt="Daily report email on December 14 at 8:13 am: soil 75% with a low of 69%, soil temperature 6 to 17.3°C, light 12.3 mol/m² a day, no rain forecast" width="400">

*December 14, 8:13 am: the daily report. The soil dipped to 69%, just under the germination target. The forecast loaded for the first time since the switch to the National Weather Service, with no rain for the next 3 days. Its first day was December 13, not December 14, because the weather data still held periods that had already started. I fixed it the same day so the forecast starts today.*

<img src="photos/grow/day-8-water-email.jpg" alt="Agent email on December 14 at 12:38 pm saying to water now because soil moisture is 69%, below the target band" width="400">

*December 14, 12:38 pm: the first watering email. The soil was at 69%, under the 70% bottom of the germination target. That evening I watered the planter with about half of the green watering can, without measuring.*

<img src="photos/grow/day-8-too-wet-email.jpg" alt="Agent email on December 14 at 6:38 pm saying the soil is too wet at 92%, above the target band" width="400">

*December 14, 6:38 pm: too wet, let it drain. After the watering, the soil was at 92%, just over the 90% top of the germination target.*

<img src="photos/grow/day-8.jpg" alt="Both planters from above on the evening of day 8, with more small sprouts in the sensor planter" width="400">

*Day 8, evening, seen from above. More sprouts are up in the sensor planter.*

## Day 9

<img src="photos/grow/day-9-water-email.jpg" alt="Agent email on December 15 at 12:39 am saying to water now, with the soil at 93%" width="400">

*December 15, 12:39 am: water now. A wrong call. The soil was at 93%, over the 90% top of the germination target, so it needed to dry, not more water. The soil agent used one answer for both "water now" and "too wet", and nothing checked that its advice fit the reading. I fixed it the same day: the agent still decides whether to act, but the code now writes the "water" or "do not water" sentence from the soil reading.*

<img src="photos/grow/day-9-too-wet-email.jpg" alt="Agent email on December 15 at 6:38 am saying the soil is too wet at 92% and to let it dry before watering again" width="400">

*December 15, 6:38 am: too wet, let it dry. The soil was at 92%, and this time the advice matched the reading.*

<img src="photos/grow/day-9-report-email.jpg" alt="Daily report email on December 15: soil 92% with a low of 67%, soil temperature 6.8 to 17.7°C, light 13.5 mol/m² a day, no rain forecast, do not water" width="400">

*December 15: the daily report. It said not to water and pointed out that the agent emails contradicted each other. The forecast started on the right day, with no rain for the next 3 days.*

<img src="photos/grow/day-9.jpg" alt="Both planters from above in daylight on day 9, with a cluster of sprouts in the sensor planter and a few in the other" width="400">

*Day 9, seen from above. More sprouts are up in the sensor planter, and a few are showing in my mom's.*

## Day 10

<img src="photos/grow/day-10-too-wet-email-1.jpg" alt="Agent email on December 16 at 12:38 am saying the soil is too wet at 92% and not to water" width="400">

<img src="photos/grow/day-10-too-wet-email-2.jpg" alt="Agent email on December 16 at 6:38 am with the same too-wet message, soil at 92%" width="400">

*December 16, 12:38 am and 6:38 am: too wet, twice, both at 92%. The soil had read between 85% and 93% since the December 14 watering, when I took the sensor out to water and put it back. Nothing stopped the same email from repeating every time a reading landed over 90%. I fixed it the same day: a too-wet email now goes out once per soaking.*

<img src="photos/grow/day-10-report-email.jpg" alt="Daily report email on December 16: soil 93% with a low of 85%, soil temperature 9 to 15.9°C, light 11.9 mol/m² a day, no rain forecast, do not water" width="400">

*December 16: the daily report. The light was 11.9 mol/m² a day, just under the 12 to 15 target, and no rain is forecast for the next 3 days.*

<img src="photos/grow/day-10.jpg" alt="Both planters from above on the evening of day 10, with more sprouts in the sensor planter and a few in the other" width="400">

*Day 10, evening, seen from above. More sprouts are up in the sensor planter than in my mom's.*

## Day 11

<img src="photos/grow/day-11-report-email.jpg" alt="Daily report email on December 17: soil 86% with a range of 80 to 92%, soil temperature 8.9 to 16.5°C, light 12.1 mol/m² a day, no rain forecast, no agent emails in the last 24 hours" width="400">

*December 17: the daily report. The soil sat between 80% and 92%, inside the 60 to 90% target for most of the day, so no watering. No agent emails went out in the last 24 hours, so the too-wet email no longer repeats.*

<img src="photos/grow/day-11.jpg" alt="Both planters from above on the evening of day 11, with sprouts spread across the sensor planter and more showing in the other" width="400">

*Day 11, evening, seen from above. More sprouts are showing in my mom's planter, and the sensor planter still has more.*

## Day 12

<img src="photos/grow/day-12-report-email.jpg" alt="Daily report email on December 18: soil 85% with a range of 78 to 86%, soil temperature 8.6 to 15.8°C, light 12.4 mol/m² a day, 5.3 mm of rain forecast for December 20, no agent emails in the last 24 hours" width="400">

*December 18: the daily report. The soil stayed between 78% and 86%, inside the 60 to 90% target all day, so no watering. Rain is forecast for December 20 after two dry, warm days. No agent emails went out.*

<img src="photos/grow/day-12.jpg" alt="Both planters from above in the afternoon sun on day 12, with seedlings spread across both and larger leaves in the sensor planter" width="400">

*Day 12, afternoon, seen from above. The seedlings in both planters are bigger, and the sensor planter's are still ahead.*

## Day 13

<img src="photos/grow/day-13-report-email.jpg" alt="Daily report email on December 19: soil 86% with a range of 79 to 86%, soil temperature 10.1 to 17.3°C, light 12.8 mol/m² a day, 6.9 mm of rain forecast for December 20 and 3.3 mm for December 21, no agent emails in the last 24 hours" width="400">

*December 19: the daily report. Soil, soil temperature and light were all inside their targets, so no watering. Rain is forecast for December 20 and 21. No agent emails went out.*

<img src="photos/grow/day-13.jpg" alt="Both planters from above in the afternoon sun on day 13, with small seedlings in both and denser clusters in the sensor planter" width="400">

*Day 13, afternoon, seen from above. The sensor planter still has more seedlings than my mom's.*

## Day 14

<img src="photos/grow/day-14-report-email.jpg" alt="Daily report email on December 20: soil 85% with a range of 78 to 87%, soil temperature 10.1 to 16.8°C, light 10.6 mol/m² a day, 8.1 mm of rain forecast for December 20 and 3.3 mm for December 21, no agent emails in the last 24 hours" width="400">

*December 20: the daily report. The soil stayed between 78% and 87%, so no watering. The light was 10.6 mol/m² a day, under the 12 to 15 target. Rain is forecast for the same day and the next. No agent emails went out.*

<img src="photos/grow/day-14.jpg" alt="Both planters from above on the evening of day 14, with seedlings in both and the densest clusters in the sensor planter" width="400">

*Day 14, evening, seen from above. The seedlings are filling in on the right side of the sensor planter.*

## Day 15

<img src="photos/grow/day-15-report-email.jpg" alt="Daily report email on December 21: soil 84% with a range of 78 to 86%, soil temperature 10.9 to 17.2°C, light 11.1 mol/m² a day, 6.1 mm of rain forecast for December 21, no agent emails in the last 24 hours" width="400">

*December 21: the daily report. The soil stayed inside its target, so no watering, and the light was just under its target at 11.1 mol/m² a day. The report called the December 21 rain "tomorrow", but that was the day it was sent. No agent emails went out.*

<img src="photos/grow/day-15.jpg" alt="Both planters from above on the evening of day 15, with leafy clusters along the right side of the sensor planter and smaller groups in the other" width="400">

*Day 15, evening, seen from above. The clusters in the sensor planter are thicker, and my mom's seedlings are bigger too.*

## Day 16

<img src="photos/grow/day-16-report-email.jpg" alt="Daily report email on December 22: soil 83% with a range of 78 to 84%, soil temperature 7 to 14.5°C, light 6.6 mol/m² a day, 2.8 mm of rain forecast for December 24, no agent emails in the last 24 hours" width="400">

*December 22: the daily report. The first report in the bulbing stage, which has the same 60 to 90% soil target. No watering. The light was 6.6 mol/m² a day, about half the target, and the soil cooled to 7°C, below the 10 to 18°C best range. No agent emails went out.*

<img src="photos/grow/day-16.jpg" alt="Both planters from above on the evening of day 16, with leafy clusters in the sensor planter and scattered seedlings in the other" width="400">

*Day 16, evening, seen from above. The sensor planter is still ahead of my mom's.*

## Day 17

<img src="photos/grow/day-17-report-email.jpg" alt="Daily report email on December 23: soil 79% with a range of 77 to 84%, soil temperature 6.5 to 14.3°C, light 12.9 mol/m² a day, 4.6 mm of rain forecast for December 24 and 6.9 mm for December 25, no agent emails in the last 24 hours" width="400">

*December 23: the daily report. The light was back inside its target at 12.9 mol/m² a day. The soil was at 79%, so no watering, and it cooled to 6.5°C. Rain is forecast for December 24 and 25. No agent emails went out.*

<img src="photos/grow/day-17.jpg" alt="Both planters from above on the afternoon of day 17, with larger leaves in both and the densest clusters in the sensor planter" width="400">

*Day 17, afternoon, seen from above. The leaves are bigger in both planters than on day 13.*

## Day 18

<img src="photos/grow/day-18-report-email.jpg" alt="Daily report email on December 24: soil 81% with a range of 76 to 83%, soil temperature 6.2 to 13.3°C, light 11.8 mol/m² a day, rain forecast for all 3 days with 19.6 mm on December 26, no agent emails in the last 24 hours" width="400">

*December 24: the daily report. The soil was at 81%, so no watering. Rain is forecast for the next 3 days, and the report warned that the 19.6 mm on December 26 could push the soil over 90%. The light was just under its target at 11.8 mol/m² a day. No agent emails went out.*

<img src="photos/grow/day-18.jpg" alt="Both planters from above on the evening of day 18, with crowded leafy clusters along the right side of the sensor planter and smaller groups in the other" width="400">

*Day 18, evening, seen from above. The clusters in the sensor planter are crowded now, and my mom's seedlings have more space between them.*

## Day 19

<img src="photos/grow/day-19-report-email.jpg" alt="Daily report email on December 25: soil 78% with a range of 75 to 82%, soil temperature 6.8 to 10.8°C, light 6.5 mol/m² a day, 7.1 mm of rain forecast for December 25 and 15.5 mm for December 26, no agent emails in the last 24 hours" width="400">

*December 25: the daily report. The soil was at 78%, so no watering. The light was about half its target at 6.5 mol/m² a day. The rain forecast for December 26 dropped from 19.6 mm to 15.5 mm. No agent emails went out.*

<img src="photos/grow/day-19.jpg" alt="Both planters from above on the evening of day 19, with dense leafy clusters along the right side of the sensor planter and smaller groups in the other" width="400">

*Day 19, evening, seen from above. The sensor planter is still the fuller of the two.*

## Day 20

<img src="photos/grow/day-20-report-email.jpg" alt="Daily report email on December 26: soil 80% with a range of 75 to 81%, soil temperature 10.4 to 16.4°C, light 13 mol/m² a day, 10.4 mm of rain forecast for December 26 and 15.5 mm for December 28, no agent emails in the last 24 hours" width="400">

*December 26: the daily report. The soil was at 80%, so no watering. The light was back inside its target at 13 mol/m² a day, and the soil stayed above 10°C. The rain forecast for the day dropped again, to 10.4 mm. No agent emails went out.*

<img src="photos/grow/day-20.jpg" alt="Both planters from above on the afternoon of day 20, with wet concrete beside them and leafy clusters in the sensor planter" width="400">

*Day 20, afternoon, seen from above. The patio beside the planters is wet.*

## Day 21

<img src="photos/grow/day-21-report-email.jpg" alt="Daily report email on December 27: soil 76% with a range of 74 to 81%, soil temperature 10.3 to 13.5°C, light 1.9 mol/m² a day, no rain forecast for December 27, then 12.4 mm for December 28 and 19.1 mm for December 29, no agent emails in the last 24 hours" width="400">

*December 27: the daily report. The soil was at 76% and peaked at 81% over the last 24 hours, so it never passed the 90% the day 18 report warned about. The light was far below its target at 1.9 mol/m² a day. Rain is forecast for December 28 and 29. No agent emails went out.*

<img src="photos/grow/day-21.jpg" alt="Both planters from above in the afternoon sun on day 21, with leafy clusters filling the right side of the sensor planter and smaller groups in the other" width="400">

*Day 21, afternoon, seen from above. The clusters in the sensor planter are still crowded, and my mom's seedlings still have more space.*

## Day 23

<img src="photos/grow/day-23-report-email.jpg" alt="Daily report email on December 29: soil 79% with a range of 73 to 80%, soil temperature 10.1 to 12.4°C, light 2.1 mol/m² a day, 25.9 mm of rain forecast for December 29, 18.8 mm for December 30 and 20.6 mm for December 31, no agent emails in the last 24 hours" width="400">

*December 29: the daily report. The soil was at 79%, so no watering. The light was far below its target at 2.1 mol/m² a day, and the soil was just inside its best temperature range at 10.1°C. About 65 mm of rain is forecast over three days. No agent emails went out.*

<img src="photos/grow/day-23.jpg" alt="Both planters from above on the evening of day 23, after some seedlings were moved from the sensor planter on the right to the other planter on the left" width="400">

*Day 23, evening, seen from above, after thinning. We moved the thinned seedlings from the sensor planter into my mom's, so from here on her planter holds seedlings from both.*

## Day 24

<img src="photos/grow/day-24-report-email.jpg" alt="Daily report email on December 30: soil 79% with a range of 73 to 80%, soil temperature 9.9 to 13.4°C, light 1.5 mol/m² a day, 13.5 mm of rain forecast for December 30, 16.8 mm for December 31 and 20.8 mm for January 1, no agent emails in the last 24 hours" width="400">

*December 30: the daily report. The soil was at 79%, so no watering. The light was far below its target at 1.5 mol/m² a day, and the soil dipped just under its best temperature range to 9.9°C overnight. About 51 mm of rain is forecast over three days. No agent emails went out.*

<img src="photos/grow/day-24.jpg" alt="Both planters from above on the afternoon of day 24, with leafy clusters in the sensor planter on the right and more widely spaced seedlings in the other planter on the left" width="400">

*Day 24, afternoon, seen from above, the day after thinning. The sensor planter is still the fuller of the two.*

## Day 25

<img src="photos/grow/day-25-report-email.jpg" alt="Daily report email on December 31: soil 79% with a range of 74 to 80%, soil temperature 12.3 to 13.8°C, light 1.1 mol/m² a day, 12.4 mm of rain forecast for December 31, 15.7 mm for January 1 and 1.5 mm for January 2, no agent emails in the last 24 hours" width="400">

*December 31: the daily report. The soil was at 79%, so no watering. The light was far below its target at 1.1 mol/m² a day, down from 1.5 the day before. The soil stayed inside its best temperature range, with a low of 12.3°C. About 30 mm of rain is forecast over three days. No agent emails went out.*

<img src="photos/grow/day-25.jpg" alt="Both planters from above on the evening of day 25, with leafy clusters along the right side of the sensor planter on the right and more widely spaced seedlings in the other planter on the left" width="400">

*Day 25, evening, seen from above. The sensor planter is still the fuller of the two, and its clusters are still close together.*

## Day 26

<img src="photos/grow/day-26-report-email.jpg" alt="Daily report email on January 1: soil 79% with a range of 73 to 80%, soil temperature 11.5 to 13.4°C, light 1.4 mol/m² a day, 4.3 mm of rain forecast for January 1, 4.1 mm for January 2 and 19.3 mm for January 3, no agent emails in the last 24 hours" width="400">

*January 1: the daily report. The soil was at 79%, so no watering. The light was far below its target at 1.4 mol/m² a day, up slightly from 1.1 the day before. The soil stayed inside its best temperature range, with a low of 11.5°C. About 28 mm of rain is forecast over three days, most of it on January 3. No agent emails went out.*

<img src="photos/grow/day-26.jpg" alt="Both planters from above on the afternoon of day 26, with leafy clusters along the right side of the sensor planter on the right and more widely spaced seedlings in the other planter on the left" width="400">

*Day 26, afternoon, seen from above. The clusters in the sensor planter are still close together, and the seedlings in my mom's still have more space.*

## Mistakes caught during the build

| Part | Picture | Problem | Fix |
|---|---|---|---|
| Generic capacitive soil moisture sensor v1.2 | <img src="photos/parts/02-soil-moisture-sensor.jpg" alt="Generic capacitive soil moisture sensor v1.2" width="200"> | Its timer chip is an NE555, which needs at least 4.5 V and won't run reliably from the ESP32's 3.3 V. The listing never named the chip. | A sensor whose listing states a TLC555, which runs from 3.3 V. |
| NOYITO BH1750 light sensor | <img src="photos/parts/03-bh1750-light-sensor.jpg" alt="NOYITO BH1750 light sensor" width="200"> | The header pins came loose, and this build has no soldering iron. | A GY-302 BH1750 sold with the pins already soldered. |
| Miracle-Gro All Purpose Garden Soil | <img src="photos/parts/16-garden-soil.jpg" alt="Miracle-Gro All Purpose Garden Soil" width="200"> | It's made to mix into garden beds, not to fill a container. In a box it packs down and drains slowly, which stunts radish roots and keeps the soil readings high. | A potting mix labeled for container plants. |
| Soil sensor wiring | <img src="photos/build/soil-wire-wrong-pin.jpg" alt="Soil sensor's yellow AOUT wire plugged into the wrong ESP32 pin" width="200"> | The AOUT wire was on ESP32 pin 32, but the sketch reads pin 34, so the soil reading stayed near 0 in the Serial Monitor test. | AOUT on pin 34. The reading jumped to about 3190 in dry air and dropped when the sensor was gripped. |

## Credits

### Research

The thresholds in `targets.json` come from these sources:

- University of Minnesota Extension, [Growing radishes](https://extension.umn.edu/vegetables/growing-radishes): weekly water, germination time, cracking from uneven moisture.
- Penn State PlantVillage, [Radish](https://plantvillage.psu.edu/topics/radish/infos): optimal growing temperature, keeping soil evenly moist.
- Texas A&M AgriLife Extension, [Radish](https://aggie-horticulture.tamu.edu/vegetable/files/2011/10/radish.pdf): preferred temperature range, days to harvest.
- C. Currey (Iowa State University), radish daily light integral trial, summarized in [Greenhouse Grower](https://www.greenhousegrower.com/?p=165409): daily light target.
- Botanical Interests, [Cherry Belle Radish Seeds](https://botanicalinterests.com/product/Cherry-Belle-Radish-Seeds): days to maturity.
- Apogee Instruments, [Conversion: PPFD to lux](https://www.apogeeinstruments.com/conversion-ppfd-to-lux/), based on Thimijan, R. W., and Heins, R. D. (1983), HortScience 18(6): 818-822: lux to PPFD factor for sunlight.

### Data and services

- Weather forecasts from the [US National Weather Service API](https://www.weather.gov/documentation/services-web-api), from December 13.
- Weather data before December 13 by [Open-Meteo.com](https://open-meteo.com/), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- [Claude API](https://www.anthropic.com/api) by Anthropic runs the agents and writes the daily report.
- [Google Apps Script](https://developers.google.com/apps-script) and Google Sheets store the readings and serve the dashboard.
- [Geist and Geist Mono](https://fonts.google.com/specimen/Geist) fonts, licensed under the SIL Open Font License.

### Arduino libraries

- [BH1750](https://github.com/claws/BH1750) by claws
- [OneWire](https://github.com/PaulStoffregen/OneWire) by Paul Stoffregen
- [DallasTemperature](https://github.com/milesburton/Arduino-Temperature-Control-Library) by Miles Burton
- [Arduino core for ESP32](https://github.com/espressif/arduino-esp32) by Espressif
