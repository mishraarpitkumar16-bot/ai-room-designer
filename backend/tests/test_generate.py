from unittest.mock import patch

def test_generate_design_job(client, register_user):
    user_id = register_user["user_id"]

    upload_res = client.post(
        "/api/v1/uploads",
        files={"image": ("room.jpg", b"fake-image-content", "image/jpeg")},
        data={"user_id": user_id, "room_type": "living_room"}
    )
    upload_id = upload_res.json()["upload_id"]

    with patch("api.routes.generate.celery_app.send_task") as mock_task:
        response = client.post("/api/v1/generate", json={
            "upload_id": upload_id,
            "style_name": "modern_minimalist",
            "custom_prompt": "warm lighting",
            "negative_prompt": "blur",
            "num_outputs": 2,
            "guidance_scale": 7.5,
            "num_inference_steps": 30
        })

        assert response.status_code == 200
        body = response.json()
        assert "job_id" in body
        assert body["job_status"] == "queued"
        mock_task.assert_called_once()
