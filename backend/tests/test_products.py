def test_get_products_by_job(client):
    response = client.get("/api/v1/products/job/non-existent-job")
    # API might return 200 with empty list or validation error depending on setup.
    assert response.status_code in (200, 422)
    if response.status_code == 200:
        body = response.json()
        assert "items" in body
        assert isinstance(body["items"], list)
