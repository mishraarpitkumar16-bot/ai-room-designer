def test_upload_room_image(client, register_user):
    user_id = register_user["user_id"]

    files = {
        "image": ("room.jpg", b"fake-image-content", "image/jpeg")
    }
    data = {
        "user_id": user_id,
        "room_type": "living_room"
    }

    response = client.post("/api/v1/uploads", files=files, data=data)
    assert response.status_code == 200

    body = response.json()
    assert "upload_id" in body
    assert body["room_type"] == "living_room"
