# Codeinteractive Dev Diary

## Intro

I've wanted to build this project for more than a year now, but it was never the right time. I have consistently struggled
with finding time and energy to work on it, and it has been a lingering dissatisfaction of mine.

This will change today.

Starting today (October 23rd 2024), **each day** I will spend **at least 30 minutes** working on this project. I don't expect to be very productive most days, but each day, for at least 30 minutes, I will stare at the screen and force myself to work.

I will not skip days and make up for it the next day.  
I will not use regular work, busy days, sad days or sickness as an excuse.  
I will not procrastinate or consume any content in this designated time.  
This time that I have allocated is sacred to me and I will protect it.
I will make every minute count.  
Whatever happens, I will keep this promise to myself.

I will keep at this until I've completed the project. The definition of completed is to be determined, but will at least consist of a usable product used by real people.

Each day, I will track time spent and write down not only technical progress, but also thoughts and feelings.

One day, I will look back at this document with pride.

A journey of a thousand miles begins with a single step, and today I make my first.

## 2024/23/10

### Notes

The current state of the project is that I've given up on trying to set up Firecracker and moved to a simple solution of running the code inside Docker. I will build the product using Docker and worry about scaling and security later.

I'm trying to run code inside my docker container, but can't get get the dotnet command to work. I've installed dotnet using instructions from the Microsoft docs, but the PATH doesn't seem to be configured.

exec: "dotnet": executable file not found in $PATH

I've found new instructions, and now it works flawlessly.

I've managed to set up a test environment for a user and run the tests by hitting the endpoint. I now have to be able to update files, and have the output of the test be sent back as the response. Once I've done that, I will switch to testing using the UI.

All done, I can switch to the UI now. It's been a while since I've worked on it and I'm very excited.

Set up CORS, done some refactoring. I can see output in the UI (error), and that's where I'll wrap things up.

Tomorrow, I need to organize the test project into different files and get it to run properly

### Info

**logged:** 2h 45m @ 23:05  
**feeling:** productive, satisfied with progress
