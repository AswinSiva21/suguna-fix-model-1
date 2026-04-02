"""
Suguna Appliance Sales & Service Management System - API Tests
Tests: OTP Auth, Products, Orders, Services, Profile
"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://suguna-appliance-1.preview.emergentagent.com')

# Test data
TEST_PHONE = "+919999999999"
ADMIN_PHONE = "+919876543210"
NEW_USER_PHONE = "+919111222333"


class TestHealthAndProducts:
    """Test public endpoints - Products and Categories"""
    
    def test_products_list(self):
        """GET /api/products should return 12 seeded appliances"""
        response = requests.get(f"{BASE_URL}/api/products")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        assert "products" in data, "Response should contain 'products' key"
        products = data["products"]
        assert len(products) >= 12, f"Expected at least 12 products, got {len(products)}"
        
        # Verify product structure
        product = products[0]
        assert "id" in product
        assert "name" in product
        assert "category" in product
        assert "price" in product
        print(f"✅ Products list: {len(products)} products returned")
    
    def test_product_categories(self):
        """GET /api/products/categories should return distinct categories"""
        response = requests.get(f"{BASE_URL}/api/products/categories")
        assert response.status_code == 200
        
        data = response.json()
        assert "categories" in data
        categories = data["categories"]
        assert len(categories) > 0, "Should have at least one category"
        print(f"✅ Categories: {categories}")
    
    def test_product_by_id(self):
        """GET /api/products/:id should return single product"""
        response = requests.get(f"{BASE_URL}/api/products/1")
        assert response.status_code == 200
        
        data = response.json()
        assert "product" in data
        product = data["product"]
        assert product["id"] == 1
        print(f"✅ Product by ID: {product['name']}")
    
    def test_product_filter_by_category(self):
        """GET /api/products?category=Television should filter products"""
        response = requests.get(f"{BASE_URL}/api/products?category=Television")
        assert response.status_code == 200
        
        data = response.json()
        products = data["products"]
        for p in products:
            assert p["category"] == "Television", f"Expected Television, got {p['category']}"
        print(f"✅ Category filter: {len(products)} Television products")


class TestOTPAuthentication:
    """Test OTP-based login flow"""
    
    def test_send_otp(self):
        """POST /api/auth/send-otp should return random OTP in dev mode"""
        response = requests.post(
            f"{BASE_URL}/api/auth/send-otp",
            json={"phone": TEST_PHONE}
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        
        data = response.json()
        assert data["success"] == True
        assert "otp" in data, "OTP should be returned in dev mode"
        assert len(data["otp"]) == 6, "OTP should be 6 digits"
        print(f"✅ Send OTP: OTP={data['otp']}")
    
    def test_send_otp_missing_phone(self):
        """POST /api/auth/send-otp without phone should return 400"""
        response = requests.post(
            f"{BASE_URL}/api/auth/send-otp",
            json={}
        )
        assert response.status_code == 400
        data = response.json()
        assert "error" in data
        print(f"✅ Send OTP validation: {data['error']}")
    
    def test_verify_otp_and_login(self):
        """POST /api/auth/verify-otp should authenticate and return JWT + user"""
        # First send OTP
        send_response = requests.post(
            f"{BASE_URL}/api/auth/send-otp",
            json={"phone": TEST_PHONE}
        )
        otp = send_response.json()["otp"]
        
        # Verify OTP
        response = requests.post(
            f"{BASE_URL}/api/auth/verify-otp",
            json={"phone": TEST_PHONE, "otp": otp}
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        
        data = response.json()
        assert data["success"] == True
        assert "token" in data, "Should return JWT token"
        assert "user" in data, "Should return user object"
        assert data["user"]["phone"] == TEST_PHONE
        print(f"✅ Verify OTP: User {data['user']['phone']} logged in")
        return data["token"]
    
    def test_verify_otp_invalid(self):
        """POST /api/auth/verify-otp with wrong OTP should return 400"""
        response = requests.post(
            f"{BASE_URL}/api/auth/verify-otp",
            json={"phone": TEST_PHONE, "otp": "000000"}
        )
        assert response.status_code == 400
        data = response.json()
        assert "error" in data
        print(f"✅ Invalid OTP rejected: {data['error']}")
    
    def test_new_user_registration(self):
        """Sending OTP to new phone then verifying should auto-create customer"""
        # Send OTP to new number
        send_response = requests.post(
            f"{BASE_URL}/api/auth/send-otp",
            json={"phone": NEW_USER_PHONE}
        )
        assert send_response.status_code == 200
        otp = send_response.json()["otp"]
        
        # Verify OTP - should create new user
        response = requests.post(
            f"{BASE_URL}/api/auth/verify-otp",
            json={"phone": NEW_USER_PHONE, "otp": otp, "name": "TEST_NewUser"}
        )
        assert response.status_code == 200
        
        data = response.json()
        assert data["success"] == True
        assert data["user"]["phone"] == NEW_USER_PHONE
        assert data["user"]["role"] == "customer", "New users should be customers"
        print(f"✅ New user auto-registered: {data['user']['phone']}")


class TestAuthenticatedEndpoints:
    """Test endpoints requiring authentication"""
    
    @pytest.fixture
    def auth_token(self):
        """Get authentication token for test user"""
        send_response = requests.post(
            f"{BASE_URL}/api/auth/send-otp",
            json={"phone": TEST_PHONE}
        )
        otp = send_response.json()["otp"]
        
        verify_response = requests.post(
            f"{BASE_URL}/api/auth/verify-otp",
            json={"phone": TEST_PHONE, "otp": otp}
        )
        return verify_response.json()["token"]
    
    @pytest.fixture
    def admin_token(self):
        """Get authentication token for admin user"""
        send_response = requests.post(
            f"{BASE_URL}/api/auth/send-otp",
            json={"phone": ADMIN_PHONE}
        )
        otp = send_response.json()["otp"]
        
        verify_response = requests.post(
            f"{BASE_URL}/api/auth/verify-otp",
            json={"phone": ADMIN_PHONE, "otp": otp}
        )
        return verify_response.json()["token"]
    
    def test_get_profile(self, auth_token):
        """GET /api/auth/profile should return authenticated user info"""
        response = requests.get(
            f"{BASE_URL}/api/auth/profile",
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        assert response.status_code == 200
        
        data = response.json()
        assert "user" in data
        assert data["user"]["phone"] == TEST_PHONE
        print(f"✅ Profile: {data['user']['phone']}, role={data['user']['role']}")
    
    def test_profile_without_auth(self):
        """GET /api/auth/profile without token should return 401"""
        response = requests.get(f"{BASE_URL}/api/auth/profile")
        assert response.status_code == 401
        print("✅ Profile requires authentication")


class TestOrders:
    """Test order creation and retrieval"""
    
    @pytest.fixture
    def auth_token(self):
        """Get authentication token"""
        send_response = requests.post(
            f"{BASE_URL}/api/auth/send-otp",
            json={"phone": TEST_PHONE}
        )
        otp = send_response.json()["otp"]
        
        verify_response = requests.post(
            f"{BASE_URL}/api/auth/verify-otp",
            json={"phone": TEST_PHONE, "otp": otp}
        )
        return verify_response.json()["token"]
    
    def test_create_order(self, auth_token):
        """POST /api/orders with items should create order in MySQL"""
        order_data = {
            "items": [
                {"product_id": 1, "quantity": 1},
                {"product_id": 5, "quantity": 2}
            ],
            "delivery_address": "TEST_123 Test Street, Test City",
            "delivery_phone": "+919999999999",
            "notes": "TEST order - please ignore"
        }
        
        response = requests.post(
            f"{BASE_URL}/api/orders",
            json=order_data,
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        assert response.status_code == 201, f"Expected 201, got {response.status_code}: {response.text}"
        
        data = response.json()
        assert data["success"] == True
        assert "order" in data
        order = data["order"]
        assert order["delivery_address"] == order_data["delivery_address"]
        assert order["status"] == "pending"
        print(f"✅ Order created: ID={order['id']}, Total={order['total_amount']}")
        return order["id"]
    
    def test_create_order_missing_items(self, auth_token):
        """POST /api/orders without items should return 400"""
        response = requests.post(
            f"{BASE_URL}/api/orders",
            json={"delivery_address": "Test", "delivery_phone": "123"},
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        assert response.status_code == 400
        print("✅ Order validation: items required")
    
    def test_create_order_missing_address(self, auth_token):
        """POST /api/orders without address should return 400"""
        response = requests.post(
            f"{BASE_URL}/api/orders",
            json={"items": [{"product_id": 1, "quantity": 1}]},
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        assert response.status_code == 400
        print("✅ Order validation: address required")
    
    def test_get_my_orders(self, auth_token):
        """GET /api/orders/my should return user's orders with items"""
        response = requests.get(
            f"{BASE_URL}/api/orders/my",
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        assert response.status_code == 200
        
        data = response.json()
        assert "orders" in data
        orders = data["orders"]
        print(f"✅ My orders: {len(orders)} orders found")
        
        # Verify order structure if orders exist
        if len(orders) > 0:
            order = orders[0]
            assert "items" in order, "Order should include items"
            assert "total_amount" in order
            assert "status" in order
    
    def test_orders_without_auth(self):
        """GET /api/orders/my without token should return 401"""
        response = requests.get(f"{BASE_URL}/api/orders/my")
        assert response.status_code == 401
        print("✅ Orders require authentication")


class TestServices:
    """Test service request creation and retrieval"""
    
    @pytest.fixture
    def auth_token(self):
        """Get authentication token"""
        send_response = requests.post(
            f"{BASE_URL}/api/auth/send-otp",
            json={"phone": TEST_PHONE}
        )
        otp = send_response.json()["otp"]
        
        verify_response = requests.post(
            f"{BASE_URL}/api/auth/verify-otp",
            json={"phone": TEST_PHONE, "otp": otp}
        )
        return verify_response.json()["token"]
    
    def test_create_service_request(self, auth_token):
        """POST /api/services should create service booking in MySQL"""
        service_data = {
            "service_type": "Repair",
            "appliance_type": "Air Conditioner",
            "problem_description": "TEST_AC not cooling properly",
            "service_address": "TEST_456 Service Street, Test City",
            "service_phone": "+919999999999",
            "preferred_date": "2026-02-15",
            "preferred_time": "10:00 AM"
        }
        
        response = requests.post(
            f"{BASE_URL}/api/services",
            json=service_data,
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        assert response.status_code == 201, f"Expected 201, got {response.status_code}: {response.text}"
        
        data = response.json()
        assert data["success"] == True
        assert "service" in data
        service = data["service"]
        assert service["service_type"] == service_data["service_type"]
        assert service["status"] == "pending"
        print(f"✅ Service created: ID={service['id']}, Type={service['service_type']}")
        return service["id"]
    
    def test_create_service_missing_fields(self, auth_token):
        """POST /api/services without required fields should return 400"""
        response = requests.post(
            f"{BASE_URL}/api/services",
            json={"service_type": "Repair"},
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        assert response.status_code == 400
        print("✅ Service validation: description and address required")
    
    def test_get_my_services(self, auth_token):
        """GET /api/services/my should return user's service requests"""
        response = requests.get(
            f"{BASE_URL}/api/services/my",
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        assert response.status_code == 200
        
        data = response.json()
        assert "services" in data
        services = data["services"]
        print(f"✅ My services: {len(services)} service requests found")
        
        # Verify service structure if services exist
        if len(services) > 0:
            service = services[0]
            assert "service_type" in service
            assert "status" in service
    
    def test_services_without_auth(self):
        """GET /api/services/my without token should return 401"""
        response = requests.get(f"{BASE_URL}/api/services/my")
        assert response.status_code == 401
        print("✅ Services require authentication")


class TestAdminEndpoints:
    """Test admin-only endpoints"""
    
    @pytest.fixture
    def admin_token(self):
        """Get authentication token for admin user"""
        send_response = requests.post(
            f"{BASE_URL}/api/auth/send-otp",
            json={"phone": ADMIN_PHONE}
        )
        otp = send_response.json()["otp"]
        
        verify_response = requests.post(
            f"{BASE_URL}/api/auth/verify-otp",
            json={"phone": ADMIN_PHONE, "otp": otp}
        )
        return verify_response.json()["token"]
    
    @pytest.fixture
    def customer_token(self):
        """Get authentication token for customer user"""
        send_response = requests.post(
            f"{BASE_URL}/api/auth/send-otp",
            json={"phone": TEST_PHONE}
        )
        otp = send_response.json()["otp"]
        
        verify_response = requests.post(
            f"{BASE_URL}/api/auth/verify-otp",
            json={"phone": TEST_PHONE, "otp": otp}
        )
        return verify_response.json()["token"]
    
    def test_admin_get_all_orders(self, admin_token):
        """GET /api/orders (admin) should return all orders"""
        response = requests.get(
            f"{BASE_URL}/api/orders",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200
        
        data = response.json()
        assert "orders" in data
        print(f"✅ Admin orders: {len(data['orders'])} total orders")
    
    def test_customer_cannot_get_all_orders(self, customer_token):
        """GET /api/orders (customer) should return 403"""
        response = requests.get(
            f"{BASE_URL}/api/orders",
            headers={"Authorization": f"Bearer {customer_token}"}
        )
        assert response.status_code == 403
        print("✅ Customer cannot access all orders")
    
    def test_admin_get_all_services(self, admin_token):
        """GET /api/services (admin) should return all service requests"""
        response = requests.get(
            f"{BASE_URL}/api/services",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200
        
        data = response.json()
        assert "services" in data
        print(f"✅ Admin services: {len(data['services'])} total service requests")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
