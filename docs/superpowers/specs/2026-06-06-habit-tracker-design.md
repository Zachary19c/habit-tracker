# Habit Tracker Design

## Goal
Build a lightweight habit tracker that helps users manage daily habits, track streaks, see progress over time, and visualize consistency without requiring a backend.

## Approved Direction
The app uses a single-page bento dashboard inspired by the provided reference. The dashboard combines:

- A top-right `+ New Habit` action in the page header.
- A `Today's Progress` card with completed habits, completion percentage, and habit summary cards.
- A dark weekly/monthly progress card.
- A streak momentum card matching the reference image: circular weekday indicators, weekday labels, and `Maintain your streaks` copy.
- A GitHub-style consistency calendar as a large lower dashboard section.

## Features
- Users can create, edit, and delete habits.
- Users can mark habits complete or incomplete for the current day.
- The app shows current streak and longest streak per habit.
- The dashboard shows habits completed today, weekly completion rate, monthly completion rate, and total habit completions.
- The calendar shows completed, partial, and missed days as color-coded activity cells.

## Data Model
The app stores all data in browser `localStorage`.

Each habit has:
- `id`
- `name`
- `description`
- `color`
- `createdAt`
- `completions`, an array of date strings in `YYYY-MM-DD` format

## Architecture
Use a fresh Next.js app with TypeScript and Tailwind. Keep calculations in a small utility module so streak and completion logic can be tested independently from the UI. The main page can be a client component because habit state is local and interactive.

## Testing
Automated tests should cover date and progress logic:
- Daily completion counts.
- Weekly and monthly completion rates.
- Current and longest streak calculations.
- Calendar day status calculation.

Manual verification should cover:
- Creating, editing, and deleting a habit.
- Toggling today's completion.
- Seeing dashboard stats update immediately.
- Refreshing the page and confirming data persists.
