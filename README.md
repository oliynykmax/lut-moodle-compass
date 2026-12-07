# LUT Moodle Compass

A Chrome and Chromium extension that tidies up Home, Dashboard, and My courses on [LUT Moodle](https://moodle.lut.fi/). It keeps the Moodle theme and native controls.

- **Home:** moves the native course search above the catalog.
- **Dashboard:** puts the agenda above the course directory so deadlines are visible first. Filter the directory by course title or code.
- **My courses:** compact course cards and pins stored in your browser.

## Install

```sh
git clone https://github.com/oliynykmax/lut-moodle-compass.git
```

Open `chrome://extensions`, enable **Developer mode**, then choose **Load unpacked** and select the cloned folder. Disable the old ZIP copy if you have one. Refresh Moodle.

## Update

Run `git pull --ff-only` in the cloned folder, click **Reload** on Compass at `chrome://extensions`, and refresh Moodle.

Compass runs only on LUT Moodle. It doesn't submit work, make background requests, or send analytics. Browser-local storage contains course pins. This project is not affiliated with LUT.
