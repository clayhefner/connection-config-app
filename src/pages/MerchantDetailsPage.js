import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Layout, Button, Space, Typography, Row, Col, Tag, Divider, Card } from "antd";
import { ArrowLeftOutlined } from "@ant-design/icons";

const { Header, Content } = Layout;
const { Title, Text } = Typography;

const THEME = {
  primaryColor: "#4013be",
};

const MerchantDetailsPage = ({ merchants }) => {
  const { merchantKey, connectionType } = useParams();
  const navigate = useNavigate();

  // Find the merchant and connection data
  const merchant = merchants?.find((m) => m.key === merchantKey);
  const connectionData = merchant
    ? {
        ...merchant[connectionType],
        merchantName: merchant.merchantName,
        merchantId: merchant.merchantId,
        externalId: merchant.externalId,
        labels: merchant.labels,
        plan: merchant.plan,
      }
    : null;

  if (!merchant || !connectionData) {
    return (
      <Layout style={{ minHeight: "100vh" }}>
        <Header
          style={{
            background: THEME.primaryColor,
            padding: "0 50px",
            display: "flex",
            alignItems: "center",
          }}
        >
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate("/")}
            style={{
              marginRight: 16,
              backgroundColor: "rgba(255,255,255,0.2)",
              color: "#fff",
              border: "none",
            }}
          >
            Back
          </Button>
          <Title level={2} style={{ color: "white", margin: 0 }}>
            Merchant Not Found
          </Title>
        </Header>
        <Content style={{ padding: "50px" }}>
          <Text>Merchant or connection not found.</Text>
        </Content>
      </Layout>
    );
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "Active":
        return "green";
      case "Unconfigured":
        return "red";
      case "Pending":
        return "orange";
      case "Requirements":
        return "red";
      default:
        return "default";
    }
  };

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Header
        style={{
          background: THEME.primaryColor,
          padding: "0 50px",
          display: "flex",
          alignItems: "center",
        }}
      >
        <Button
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate("/")}
          style={{
            marginRight: 16,
            backgroundColor: "rgba(255,255,255,0.2)",
            color: "#fff",
            border: "none",
          }}
        >
          Back
        </Button>
        <Title level={2} style={{ color: "white", margin: 0 }}>
          {merchant.merchantName}
        </Title>
      </Header>
      <Content style={{ padding: "50px", backgroundColor: "#f5f5f5" }}>
        <Space direction="vertical" size="large" style={{ width: "100%" }}>
          {/* Basic Information Card */}
          <Card>
            <Title level={4} style={{ color: THEME.primaryColor, marginTop: 0 }}>
              Basic Information
            </Title>
            <Space direction="vertical" size="middle" style={{ width: "100%" }}>
              <Row gutter={16}>
                <Col span={6}>
                  <Text strong>Merchant Name:</Text>
                </Col>
                <Col span={18}>
                  <Text>{merchant.merchantName}</Text>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={6}>
                  <Text strong>Merchant ID:</Text>
                </Col>
                <Col span={18}>
                  <Text>{merchant.merchantId}</Text>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={6}>
                  <Text strong>External ID:</Text>
                </Col>
                <Col span={18}>
                  <Text>{merchant.externalId}</Text>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={6}>
                  <Text strong>Plan:</Text>
                </Col>
                <Col span={18}>
                  <Tag color="blue">{merchant.plan}</Tag>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={6}>
                  <Text strong>Labels:</Text>
                </Col>
                <Col span={18}>
                  <Space size="small" wrap>
                    {merchant.labels.split(",").map((label, index) => (
                      <Tag key={index}>{label.trim()}</Tag>
                    ))}
                  </Space>
                </Col>
              </Row>
            </Space>
          </Card>

          {/* Connection Information Card */}
          <Card>
            <Space align="center" style={{ marginBottom: 20 }}>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: "8px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: "#fff",
                  border: "2px solid #e8e8e8",
                  fontSize: "20px",
                  fontWeight: "bold",
                  color:
                    connectionData?.connectionType?.toLowerCase() === "stripe"
                      ? "#635BFF"
                      : "#00A3E0",
                }}
              >
                {connectionData?.connectionType?.charAt(0) || "C"}
              </div>
              <Title level={4} style={{ color: THEME.primaryColor, margin: 0 }}>
                {connectionData.connectionType} Connection Details
              </Title>
            </Space>
            <Space direction="vertical" size="middle" style={{ width: "100%" }}>
              <Row gutter={16}>
                <Col span={6}>
                  <Text strong>Status:</Text>
                </Col>
                <Col span={18}>
                  <Tag
                    color={getStatusColor(connectionData.status)}
                    style={{ fontSize: "14px", padding: "4px 12px" }}
                  >
                    {connectionData.status}
                  </Tag>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={6}>
                  <Text strong>Onboarding Date:</Text>
                </Col>
                <Col span={18}>
                  <Text>{connectionData.onboardingDate || "N/A"}</Text>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={6}>
                  <Text strong>Merchant Account:</Text>
                </Col>
                <Col span={18}>
                  <Text>{connectionData.merchantAccount || "Not configured"}</Text>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={6}>
                  <Text strong>API Key:</Text>
                </Col>
                <Col span={18}>
                  <Text>
                    {connectionData.apiKey
                      ? "••••••••••••" + connectionData.apiKey.slice(-4)
                      : "Not configured"}
                  </Text>
                </Col>
              </Row>
            </Space>
          </Card>

          {/* All Connections Card */}
          <Card>
            <Title level={4} style={{ color: THEME.primaryColor, marginTop: 0 }}>
              All Connections
            </Title>
            <Space direction="vertical" size="middle" style={{ width: "100%" }}>
              <Row gutter={16}>
                <Col span={6}>
                  <Text strong>Stripe:</Text>
                </Col>
                <Col span={18}>
                  <Tag
                    color={getStatusColor(merchant.stripe.status)}
                    style={{ cursor: "pointer" }}
                    onClick={() =>
                      navigate(`/merchant/${merchant.key}/stripe`)
                    }
                  >
                    {merchant.stripe.status}
                  </Tag>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={6}>
                  <Text strong>Payrix:</Text>
                </Col>
                <Col span={18}>
                  <Tag
                    color={getStatusColor(merchant.payrix.status)}
                    style={{ cursor: "pointer" }}
                    onClick={() =>
                      navigate(`/merchant/${merchant.key}/payrix`)
                    }
                  >
                    {merchant.payrix.status}
                  </Tag>
                </Col>
              </Row>
            </Space>
          </Card>

          {/* Requirements Card - if applicable */}
          {connectionData.status === "Requirements" &&
            connectionData.missingRequirements?.length > 0 && (
              <Card style={{ borderColor: "#faad14", borderWidth: 2 }}>
                <Title level={4} style={{ color: "#d48806", marginTop: 0 }}>
                  Missing Requirements ({connectionData.missingRequirements.length})
                </Title>
                <Text style={{ display: "block", marginBottom: 16 }}>
                  The following information is required to complete onboarding:
                </Text>
                <div
                  style={{
                    maxHeight: "400px",
                    overflowY: "auto",
                    backgroundColor: "#fffbf0",
                    padding: "16px",
                    borderRadius: "4px",
                  }}
                >
                  <ul style={{ margin: 0, paddingLeft: "20px" }}>
                    {connectionData.missingRequirements.map((req, index) => (
                      <li key={index} style={{ marginBottom: "8px" }}>
                        {req}
                      </li>
                    ))}
                  </ul>
                </div>
              </Card>
            )}
        </Space>
      </Content>
    </Layout>
  );
};

export default MerchantDetailsPage;
