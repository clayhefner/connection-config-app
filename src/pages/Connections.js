import React, { useState, useMemo } from "react";
import {
  Card,
  Button,
  Space,
  Typography,
  Drawer,
  Form,
  Input,
  message,
  Tag,
  List,
  Layout,
  Menu,
  Switch,
  Avatar,
  Segmented,
  Divider,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  HomeOutlined,
  ShopOutlined,
  ApiOutlined,
  FileTextOutlined,
  SettingOutlined,
  UserOutlined,
  CrownOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";

const { Title, Text } = Typography;
const { Header, Content, Sider } = Layout;

// Theme Constants
const THEME = {
  primaryColor: "#4013be",
  stripeColor: "#635BFF",
  payrixColor: "#00A3E0",
  jarisColor: "#10b981",
  adyenColor: "#0ABF53",
  affinipayColor: "#FF6B35",
  nelnetColor: "#003B5C",
  squareColor: "#000000",
  braintreeColor: "#0077BE",
  authorizeNetColor: "#2E5C8A",
  chaseColor: "#117ACA",
  finixColor: "#6A4C93",
};

// Extended Mock Data - 12 connections to demonstrate scalability
const initialConnections = [
  {
    id: "payrix",
    name: "Payrix",
    type: "Platform Processor",
    description: "Payment processing platform with boarding capabilities",
    color: THEME.payrixColor,
    status: "configured",
    credentials: {
      apiKey: "pk_live_payrix_abc123",
      apiSecret: "sk_live_payrix_secret456",
      merchantId: "merchant_payrix_789",
    },
  },
  {
    id: "stripe-connect",
    name: "Stripe Connect",
    type: "Platform Processor",
    description: "Connect platform for seamless merchant onboarding",
    color: THEME.stripeColor,
    status: "configured",
    credentials: {
      publishableKey: "pk_live_stripe_xyz789",
      secretKey: "sk_live_stripe_secret123",
      clientId: "ca_stripe_client456",
    },
  },
  {
    id: "finix",
    name: "Finix",
    type: "Platform Processor",
    description: "Modern payment facilitation and platform infrastructure",
    color: THEME.finixColor,
    status: "unconfigured",
    credentials: null,
  },
  {
    id: "adyen",
    name: "Adyen",
    type: "Direct Processor",
    description: "Global payment processing for direct merchant integration",
    color: THEME.adyenColor,
    status: "unconfigured",
    credentials: null,
  },
  {
    id: "affinipay",
    name: "AffiniPay",
    type: "Direct Processor",
    description: "Payment solutions for professional services",
    color: THEME.affinipayColor,
    status: "unconfigured",
    credentials: null,
  },
  {
    id: "square",
    name: "Square",
    type: "Direct Processor",
    description: "All-in-one payment processing and business management",
    color: THEME.squareColor,
    status: "configured",
    credentials: {
      applicationId: "sq_app_xyz123",
      accessToken: "sq_access_abc456",
    },
  },
  {
    id: "braintree",
    name: "Braintree",
    type: "Direct Processor",
    description: "PayPal-owned payment gateway with global reach",
    color: THEME.braintreeColor,
    status: "unconfigured",
    credentials: null,
  },
  {
    id: "authorize-net",
    name: "Authorize.Net",
    type: "Direct Processor",
    description: "Trusted payment gateway for online transactions",
    color: THEME.authorizeNetColor,
    status: "unconfigured",
    credentials: null,
  },
  {
    id: "chase",
    name: "Chase Payment Solutions",
    type: "Direct Processor",
    description: "Enterprise payment processing from Chase Bank",
    color: THEME.chaseColor,
    status: "unconfigured",
    credentials: null,
  },
  {
    id: "jaris",
    name: "Jaris",
    type: "Lending",
    description: "Embedded lending and financing solutions",
    color: THEME.jarisColor,
    status: "configured",
    credentials: {
      apiKey: "jaris_api_key_xyz123",
      partnerId: "partner_jaris_456",
    },
  },
  {
    id: "nelnet",
    name: "Nelnet",
    type: "Lending",
    description: "Payment processing and lending services",
    color: THEME.nelnetColor,
    status: "unconfigured",
    credentials: null,
  },
  {
    id: "stripe-capital",
    name: "Stripe Capital",
    type: "Lending",
    description: "Flexible financing for growing businesses",
    color: THEME.stripeColor,
    status: "unconfigured",
    credentials: null,
  },
];

const Connections = () => {
  const navigate = useNavigate();
  const [connections, setConnections] = useState(initialConnections);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedConnection, setSelectedConnection] = useState(null);
  const [form] = Form.useForm();
  const [isSaving, setIsSaving] = useState(false);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [selectedMenuKey, setSelectedMenuKey] = useState("connections");
  const [filter, setFilter] = useState("all");
  const [selectedType, setSelectedType] = useState("All");

  // Calculate counts for filters
  const configuredCount = connections.filter((c) => c.status === "configured").length;
  const unconfiguredCount = connections.filter((c) => c.status === "unconfigured").length;

  // Get unique connection types
  const connectionTypes = useMemo(() => {
    const types = ["All", ...new Set(connections.map((c) => c.type))];
    return types;
  }, [connections]);

  // Filter connections based on status and type
  const filteredConnections = useMemo(() => {
    let filtered = connections;

    // Filter by status
    if (filter === "configured") {
      filtered = filtered.filter((c) => c.status === "configured");
    } else if (filter === "unconfigured") {
      filtered = filtered.filter((c) => c.status === "unconfigured");
    }

    // Filter by type
    if (selectedType !== "All") {
      filtered = filtered.filter((c) => c.type === selectedType);
    }

    return filtered;
  }, [connections, filter, selectedType]);

  const handleConfigure = (connection) => {
    setSelectedConnection(connection);
    form.resetFields();
    if (connection.credentials) {
      // Pre-fill form with masked values for editing
      const maskedCredentials = {};
      Object.keys(connection.credentials).forEach((key) => {
        maskedCredentials[key] = ""; // Don't pre-fill for security
      });
      form.setFieldsValue(maskedCredentials);
    }
    setDrawerOpen(true);
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      setIsSaving(true);

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Check for validation failure simulation
      const hasInvalid = Object.values(values).some((value) =>
        value.toLowerCase().includes("invalid")
      );

      if (hasInvalid) {
        message.error("Connection verification failed. Please check your credentials.");
        setIsSaving(false);
        return;
      }

      // Update connection
      setConnections((prev) =>
        prev.map((conn) =>
          conn.id === selectedConnection.id
            ? {
                ...conn,
                status: "configured",
                credentials: values,
              }
            : conn
        )
      );

      message.success(`${selectedConnection.name} configured successfully!`);
      setDrawerOpen(false);
      setSelectedConnection(null);
      form.resetFields();
      setIsSaving(false);
    } catch (error) {
      console.error("Validation failed:", error);
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setDrawerOpen(false);
    setSelectedConnection(null);
    form.resetFields();
  };

  const getCredentialFields = (connection) => {
    // Define credential fields for each connection type
    const credentialMap = {
      payrix: [
        { name: "apiKey", label: "API Key", required: true },
        { name: "apiSecret", label: "API Secret", required: true },
        { name: "merchantId", label: "Merchant ID", required: true },
      ],
      "stripe-connect": [
        { name: "publishableKey", label: "Publishable Key", required: true },
        { name: "secretKey", label: "Secret Key", required: true },
        { name: "clientId", label: "Client ID", required: true },
      ],
      finix: [
        { name: "applicationId", label: "Application ID", required: true },
        { name: "apiKey", label: "API Key", required: true },
      ],
      adyen: [
        { name: "apiKey", label: "API Key", required: true },
        { name: "merchantAccount", label: "Merchant Account", required: true },
        { name: "clientKey", label: "Client Key", required: true },
      ],
      affinipay: [
        { name: "publicKey", label: "Public Key", required: true },
        { name: "privateKey", label: "Private Key", required: true },
      ],
      square: [
        { name: "applicationId", label: "Application ID", required: true },
        { name: "accessToken", label: "Access Token", required: true },
      ],
      braintree: [
        { name: "merchantId", label: "Merchant ID", required: true },
        { name: "publicKey", label: "Public Key", required: true },
        { name: "privateKey", label: "Private Key", required: true },
      ],
      "authorize-net": [
        { name: "apiLoginId", label: "API Login ID", required: true },
        { name: "transactionKey", label: "Transaction Key", required: true },
      ],
      chase: [
        { name: "merchantId", label: "Merchant ID", required: true },
        { name: "apiKey", label: "API Key", required: true },
        { name: "apiSecret", label: "API Secret", required: true },
      ],
      jaris: [
        { name: "apiKey", label: "API Key", required: true },
        { name: "partnerId", label: "Partner ID", required: true },
      ],
      nelnet: [
        { name: "apiKey", label: "API Key", required: true },
        { name: "accountId", label: "Account ID", required: true },
      ],
      "stripe-capital": [
        { name: "apiKey", label: "API Key", required: true },
        { name: "accountId", label: "Account ID", required: true },
      ],
    };

    return credentialMap[connection.id] || [];
  };

  // Helper function to get type badge color
  const getTypeColor = (type) => {
    switch (type) {
      case "Platform Processor":
        return "#635BFF"; // Purple
      case "Direct Processor":
        return "#00A3E0"; // Blue
      case "Lending":
        return "#10b981"; // Green
      default:
        return "#8c8c8c"; // Gray
    }
  };

  const menuItems = [
    {
      key: "home",
      icon: <HomeOutlined />,
      label: "Home",
    },
    {
      key: "merchants",
      icon: <ShopOutlined />,
      label: "Merchants",
    },
    {
      key: "connections",
      icon: <ApiOutlined />,
      label: "Connections",
    },
    {
      key: "reports",
      icon: <FileTextOutlined />,
      label: "Reports",
    },
    {
      key: "settings",
      icon: <SettingOutlined />,
      label: "Settings",
    },
  ];

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Header
        style={{
          background: "#4013be",
          padding: "0 30px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          position: "sticky",
          top: 0,
          zIndex: 1000,
        }}
      >
        <Title level={3} style={{ color: "#fff", margin: 0 }}>
          Merchant Connections
        </Title>
        <Space size="large">
          <Space align="center">
            <Switch
              checked={isAdminMode}
              onChange={setIsAdminMode}
              style={{
                backgroundColor: isAdminMode ? "#52c41a" : "#d9d9d9",
              }}
            />
            {isAdminMode ? (
              <CrownOutlined style={{ color: "#ffd700", fontSize: "18px" }} />
            ) : (
              <UserOutlined style={{ color: "#fff", fontSize: "18px" }} />
            )}
            <Text style={{ color: "#fff" }}>
              {isAdminMode ? "Admin Mode" : "User Mode"}
            </Text>
          </Space>
          <Avatar
            style={{ backgroundColor: "#fff", color: "#4013be" }}
            icon={<UserOutlined />}
          />
        </Space>
      </Header>

      <Layout>
        <Sider
          width={200}
          style={{
            background: "#fff",
            borderRight: "1px solid #f0f0f0",
          }}
        >
          <Menu
            mode="inline"
            selectedKeys={[selectedMenuKey]}
            onClick={(e) => {
              setSelectedMenuKey(e.key);
              if (e.key === "connections") {
                navigate("/connections");
              } else if (e.key === "merchants") {
                navigate("/");
              }
            }}
            style={{
              borderRight: 0,
              paddingTop: "20px",
            }}
            items={menuItems}
          />
        </Sider>

        <Content style={{ background: "#f5f5f5" }}>
          <div style={{ padding: "24px" }}>
            {/* Header */}
            <div style={{ marginBottom: "24px" }}>
              <Title level={2} style={{ margin: 0, color: THEME.primaryColor }}>
                Platform Connections
              </Title>
              <Text style={{ color: "#8c8c8c" }}>
                Configure API credentials for payment processors and lending partners
              </Text>
            </div>

            {/* Filters */}
            <Space direction="vertical" size="middle" style={{ width: "100%", marginBottom: "24px" }}>
              {/* Status Filter */}
              <Segmented
                value={filter}
                onChange={setFilter}
                size="large"
                options={[
                  { label: `All (${connections.length})`, value: "all" },
                  {
                    label: (
                      <Space>
                        <CheckCircleOutlined />
                        Configured ({configuredCount})
                      </Space>
                    ),
                    value: "configured",
                  },
                  {
                    label: (
                      <Space>
                        <ExclamationCircleOutlined />
                        Unconfigured ({unconfiguredCount})
                      </Space>
                    ),
                    value: "unconfigured",
                  },
                ]}
              />

              {/* Type Filter */}
              <Segmented
                value={selectedType}
                onChange={setSelectedType}
                options={connectionTypes}
              />
            </Space>

            {/* Connections List - Compact View */}
            <Card
              style={{
                borderRadius: "8px",
                boxShadow: "0 1px 2px rgba(0,0,0,0.03)",
              }}
              bodyStyle={{ padding: 0 }}
            >
              <List
                dataSource={filteredConnections}
                locale={{
                  emptyText: (
                    <div style={{ padding: "60px 40px", textAlign: "center" }}>
                      <ExclamationCircleOutlined style={{ fontSize: "48px", color: "#d9d9d9", marginBottom: "16px" }} />
                      <div>
                        <Text type="secondary" style={{ fontSize: "14px" }}>
                          No connections found
                        </Text>
                      </div>
                    </div>
                  ),
                }}
                renderItem={(connection, index) => (
                  <List.Item
                    style={{
                      padding: "16px 24px",
                      borderBottom: index === filteredConnections.length - 1 ? "none" : "1px solid #f0f0f0",
                      cursor: "pointer",
                      transition: "background-color 0.2s",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = "#fafafa";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "transparent";
                    }}
                    onClick={() => handleConfigure(connection)}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        width: "100%",
                        gap: "16px",
                      }}
                    >
                      {/* Left: Logo + Name + Type */}
                      <div style={{ display: "flex", alignItems: "center", gap: "16px", flex: 1, minWidth: 0 }}>
                        {/* Logo */}
                        <div
                          style={{
                            width: "40px",
                            height: "40px",
                            borderRadius: "8px",
                            backgroundColor: connection.color,
                            color: "#fff",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "18px",
                            fontWeight: "bold",
                            flexShrink: 0,
                          }}
                        >
                          {connection.name.charAt(0)}
                        </div>

                        {/* Name + Type */}
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                            <Text strong style={{ fontSize: "15px" }}>
                              {connection.name}
                            </Text>
                          </div>
                          <Tag
                            style={{
                              backgroundColor: getTypeColor(connection.type),
                              color: "#fff",
                              border: "none",
                              fontSize: "11px",
                              fontWeight: "500",
                              padding: "1px 6px",
                              margin: 0,
                            }}
                          >
                            {connection.type}
                          </Tag>
                        </div>
                      </div>

                      {/* Right: Status + Action Button */}
                      <div style={{ display: "flex", alignItems: "center", gap: "12px", flexShrink: 0 }}>
                        {/* Status Tag */}
                        <Tag
                          icon={
                            connection.status === "configured" ? (
                              <CheckCircleOutlined />
                            ) : (
                              <ExclamationCircleOutlined />
                            )
                          }
                          color={connection.status === "configured" ? "success" : "default"}
                          style={{ margin: 0 }}
                        >
                          {connection.status === "configured" ? "Configured" : "Not Configured"}
                        </Tag>

                        {/* Action Button */}
                        <Button
                          type={connection.status === "configured" ? "default" : "primary"}
                          icon={connection.status === "configured" ? <EditOutlined /> : <PlusOutlined />}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleConfigure(connection);
                          }}
                          style={{
                            ...(connection.status === "unconfigured" && {
                              backgroundColor: THEME.primaryColor,
                              borderColor: THEME.primaryColor,
                            }),
                          }}
                        >
                          {connection.status === "configured" ? "Edit" : "Configure"}
                        </Button>
                      </div>
                    </div>
                  </List.Item>
                )}
              />
            </Card>

            {/* Configuration Drawer */}
            <Drawer
              title={
                <Space>
                  <div
                    style={{
                      width: "32px",
                      height: "32px",
                      borderRadius: "6px",
                      backgroundColor: selectedConnection?.color || THEME.primaryColor,
                      color: "#fff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "16px",
                      fontWeight: "bold",
                    }}
                  >
                    {selectedConnection?.name?.charAt(0)}
                  </div>
                  <span>Configure {selectedConnection?.name}</span>
                </Space>
              }
              placement="right"
              width={500}
              open={drawerOpen}
              onClose={handleCancel}
              maskClosable={!isSaving}
              footer={
                <div style={{ textAlign: "right" }}>
                  <Space>
                    <Button onClick={handleCancel} disabled={isSaving}>
                      Cancel
                    </Button>
                    <Button
                      type="primary"
                      onClick={handleSave}
                      loading={isSaving}
                      style={{
                        backgroundColor: THEME.primaryColor,
                        borderColor: THEME.primaryColor,
                      }}
                    >
                      {isSaving ? "Verifying..." : "Save Configuration"}
                    </Button>
                  </Space>
                </div>
              }
            >
              {selectedConnection && (
                <div>
                  <Text type="secondary" style={{ display: "block", marginBottom: "8px" }}>
                    {selectedConnection.description}
                  </Text>
                  <Text style={{ display: "block", marginBottom: "24px", fontSize: "12px", color: "#8c8c8c" }}>
                    Type: {selectedConnection.type}
                  </Text>

                  <Form form={form} layout="vertical">
                    {getCredentialFields(selectedConnection).map((field) => (
                      <Form.Item
                        key={field.name}
                        name={field.name}
                        label={field.label}
                        rules={[
                          {
                            required: field.required,
                            message: `Please enter ${field.label}`,
                          },
                        ]}
                      >
                        <Input.Password
                          placeholder={`Enter ${field.label}`}
                          disabled={isSaving}
                        />
                      </Form.Item>
                    ))}
                  </Form>

                  <div
                    style={{
                      backgroundColor: "#e6f7ff",
                      border: "1px solid #91d5ff",
                      borderRadius: "4px",
                      padding: "12px",
                      marginTop: "16px",
                    }}
                  >
                    <Text style={{ fontSize: "13px", color: "#0050b3" }}>
                      All credentials are encrypted and stored securely. Use "invalid" in any field to test validation failure.
                    </Text>
                  </div>
                </div>
              )}
            </Drawer>
          </div>
        </Content>
      </Layout>
    </Layout>
  );
};

export default Connections;
