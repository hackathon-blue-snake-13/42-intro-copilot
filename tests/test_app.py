from copy import deepcopy
import unittest

from fastapi.testclient import TestClient

from src.app import app, activities


class SignupTests(unittest.TestCase):
    def setUp(self):
        self.original_activities = deepcopy(activities)
        self.client = TestClient(app)
        self.addCleanup(self.restore_activities)

    def restore_activities(self):
        activities.clear()
        activities.update(self.original_activities)

    def test_existing_participant_is_rejected_without_changing_participants(self):
        participants = activities["Chess Club"]["participants"].copy()

        response = self.client.post(
            "/activities/Chess Club/signup", params={"email": participants[0]}
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.json(), {"detail": "Student is already signed up"})
        self.assertEqual(activities["Chess Club"]["participants"], participants)

    def test_repeated_signup_adds_student_only_once(self):
        email = "new-student@mergington.edu"

        first = self.client.post(
            "/activities/Chess Club/signup", params={"email": email}
        )
        second = self.client.post(
            "/activities/Chess Club/signup", params={"email": email}
        )

        self.assertEqual(first.status_code, 200)
        self.assertEqual(
            first.json(), {"message": f"Signed up {email} for Chess Club"}
        )
        self.assertEqual(second.status_code, 400)
        self.assertEqual(activities["Chess Club"]["participants"].count(email), 1)

    def test_student_can_register_for_a_different_activity(self):
        email = activities["Chess Club"]["participants"][0]

        response = self.client.post(
            "/activities/Programming Class/signup", params={"email": email}
        )

        self.assertEqual(response.status_code, 200)
        self.assertIn(email, activities["Programming Class"]["participants"])

    def test_student_can_unregister_from_activity(self):
        email = activities["Chess Club"]["participants"][0]

        response = self.client.delete(
            "/activities/Chess Club/participants", params={"email": email}
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json(), {"message": f"Unregistered {email} from Chess Club"}
        )
        self.assertNotIn(email, activities["Chess Club"]["participants"])

    def test_unregister_returns_not_found_for_unknown_activity(self):
        response = self.client.delete(
            "/activities/Unknown/participants",
            params={"email": "student@mergington.edu"},
        )

        self.assertEqual(response.status_code, 404)
        self.assertEqual(response.json(), {"detail": "Activity not found"})

    def test_unregister_returns_not_found_for_nonparticipant(self):
        response = self.client.delete(
            "/activities/Chess Club/participants",
            params={"email": "student@mergington.edu"},
        )

        self.assertEqual(response.status_code, 404)
        self.assertEqual(
            response.json(),
            {"detail": "Student is not signed up for this activity"},
        )
