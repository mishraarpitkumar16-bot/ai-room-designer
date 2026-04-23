def test_get_history(client):
    response = client.get("/api/v1/history")
    assert response.status_code == 200
    body = response.json()
    assert "items" in body
    assert isinstance(body["items"], list)
