# Mergington High School Activities API

A super simple FastAPI application that allows students to view and sign up for extracurricular activities.

## Features

- View all available extracurricular activities
- Sign up for activities
- Prevent duplicate signups for the same activity (HTTP 400)
- View current participants and unregister them from activities
- Sample sports, artistic, and intellectual activities

## Getting Started

1. Install the dependencies:

   ```
   pip install fastapi uvicorn
   ```

2. Run the application:

   ```
   python app.py
   ```

3. Open your browser and go to:
   - API documentation: http://localhost:8000/docs
   - Alternative documentation: http://localhost:8000/redoc

## API Endpoints

| Method | Endpoint                                                                    | Description                                      |
| ------ | --------------------------------------------------------------------------- | ------------------------------------------------ |
| GET    | `/activities`                                                               | Get all activities, including their participants |
| POST   | `/activities/{activity_name}/signup?email=student@mergington.edu`           | Sign up for an activity                          |
| DELETE | `/activities/{activity_name}/participants?email=student@mergington.edu`     | Unregister from an activity                      |

## Data Model

The application uses a simple data model with meaningful identifiers:

1. **Activities** - Uses activity name as identifier:

   - Description
   - Schedule
   - Maximum number of participants allowed
   - List of student emails who are signed up

2. **Students** - Uses email as identifier:
   - Name
   - Grade level

All data is stored in memory, which means data will be reset when the server restarts.

## Tests

Run the backend API tests from the repository root:

```
python -m pytest
```
