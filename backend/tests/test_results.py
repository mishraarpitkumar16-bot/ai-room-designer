def test_get_results_not_found(client):
    response = client.get("/api/v1/results/non-existent-id")
    assert response.status_code in (404, 422)
