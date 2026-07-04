def test_health() -> None:
    from fastapi.testclient import TestClient

    from backend.app.main import app

    with TestClient(app) as client:
        response = client.get('/health')
        assert response.status_code == 200
        assert response.json() == {'status': 'ok'}


def test_auth_register_login_and_student_flow() -> None:
    from fastapi.testclient import TestClient

    from backend.app.main import app

    email = 'admin.test@edupredict.ai'
    password = 'Admin@12345'

    with TestClient(app) as client:
        register_response = client.post('/auth/register', json={'email': email, 'password': password, 'role': 'admin'})
        if register_response.status_code == 400:
            login_response = client.post('/auth/login', json={'email': email, 'password': password})
            assert login_response.status_code == 200
            token = login_response.json()['access_token']
        else:
            assert register_response.status_code == 201
            token = register_response.json()['access_token']

        headers = {'Authorization': f'Bearer {token}'}

        create_response = client.post(
            '/students',
            headers=headers,
            json={
                'name': 'Test Student',
                'attendance_pct': 65,
                'avg_marks': 60,
                'assignment_completion_rate': 62,
                'study_hours_score': 58,
            },
        )
        assert create_response.status_code == 201

        list_response = client.get('/students', headers=headers)
        assert list_response.status_code == 200
        assert len(list_response.json()) >= 1

        kpi_response = client.get('/analytics/kpis', headers=headers)
        assert kpi_response.status_code == 200
        assert 'total_students' in kpi_response.json()

        audit_response = client.get('/analytics/audit-logs', headers=headers)
        assert audit_response.status_code == 200
        assert isinstance(audit_response.json(), list)
        assert len(audit_response.json()) >= 1

        prediction_response = client.post(
            '/predictions/score',
            headers=headers,
            json={
                'attendance_pct': 70,
                'avg_marks': 68,
                'assignment_completion_rate': 72,
                'study_hours_score': 66,
            },
        )
        assert prediction_response.status_code == 200
        payload = prediction_response.json()
        assert 'probability' in payload
        assert 'shap_values' in payload
