from unittest.mock import patch

def test_get_job_status(client, register_user):
    user_id = register_user["user_id"]

    upload_res = client.post(
        "/api/v1/uploads",
        files={"image": ("room.jpg", b"fake-image-content", "image/jpeg")},
        data={"user_id": user_id, "room_type": "living_room"}
    )
    upload_id = upload_res.json()["upload_id"]

    with patch("api.routes.generate.celery_app.send_task"):
        generate_res = client.post("/api/v1/generate", json={
            "upload_id": upload_id,
            "style_name": "modern_minimalist"
        })
        job_id = generate_res.json()["job_id"]

    response = client.get(f"/api/v1/jobs/{job_id}")
    assert response.status_code == 200

    body = response.json()
    assert body["job_id"] == job_id
    assert "job_status" in body
    assert "progress" in body
