# SmartMess Queue

Create a modern, responsive web application called **SmartMess** for hostel students to reduce the time they spend waiting in mess queues and to provide real-time information about food availability.

Build two dashboards:

**1. Student Dashboard**

* Clean modern homepage with the current meal: Breakfast, Lunch, or Dinner.

* Show food items with status: "Preparing", "Ready to Serve", "Running Low", or "Finished".

* Show the current number of students in the queue.

* Show estimated waiting time.

* Show an easy-to-understand crowd indicator: Low, Medium, or High.

* Show approximate remaining servings for each food item.

* Display important alerts such as "Lunch is ready", "Food is running low", or "Food is finished".

* Add a "Join Queue" button that generates a digital queue/token number.

* Show the student's token number and estimated position in the queue.

* Add a notification/alert section.

* Include separate sections for Breakfast, Lunch, and Dinner.

**2. Mess Staff Dashboard**

* Allow staff to update whether each food item is Preparing, Ready, Running Low, or Finished.

* Allow staff to enter/update the approximate number of servings remaining.

* Allow staff to update the current queue size.

* Automatically calculate/display estimated waiting time based on queue size.

* Add buttons to send alerts to students.

* Show today's meal menu.

* Show a simple summary of food availability and queue status.

**Design**

Use a clean, attractive college-friendly UI with a modern dashboard layout, rounded cards, icons, smooth animations, and responsive design for both mobile and desktop. Use a professional food-related color theme and make the status indicators visually obvious.

**Important prototype behavior**

Make the website interactive using HTML, CSS, and JavaScript. For the prototype, store the data locally so that changes made in the staff dashboard are reflected in the student dashboard. Simulate notifications inside the website.

Include sample data so the application looks functional immediately after opening it.

The final result should feel like a real hostel mess management application, not a simple static webpage.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/68b70003-8178-554b-9fb0-c337c6a330a2).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Deploy to Vercel

Import [kroobahan-ui/Smartmesssystem](https://github.com/kroobahan-ui/Smartmesssystem) in Vercel and deploy the `main` branch. The project is configured for Vercel's Nitro output; use `npm run build` as the build command. Vercel will provide a live `*.vercel.app` URL after deployment. The GitHub repository URL itself displays this README and is not the website.
