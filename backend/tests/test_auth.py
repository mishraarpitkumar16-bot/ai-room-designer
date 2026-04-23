def test_register_user(client, sample_user_payload):
    response = client.post("/api/v1/auth/register", json=sample_user_payload)
    assert response.status_code == 200
    data = response.json()
    assert "user_id" in data
    assert data["message"] == "User registered successfully"

def test_login_user(client, sample_user_payload):
    client.post("/api/v1/auth/register", json=sample_user_payload)

    response = client.post("/api/v1/auth/login", json={
        "email": sample_user_payload["email"],
        "password": sample_user_payload["password"]
    })

    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"
