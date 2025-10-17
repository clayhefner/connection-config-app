import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route, useNavigate } from "react-router-dom";
import { Table, Layout, Tag, Space, Typography, Menu, Switch, Avatar } from "antd";
import {
  HomeOutlined,
  UserOutlined,
  SettingOutlined,
  ShopOutlined,
  FileTextOutlined,
  CrownOutlined,
  ApiOutlined,
} from "@ant-design/icons";
import ConnectionDrawer from "./components/ConnectionDrawer";
import MerchantDetailsPage from "./pages/MerchantDetailsPage";
import Connections from "./pages/Connections";
import "antd/dist/reset.css";
import "./App.css";

const { Header, Content, Sider } = Layout;
const { Title, Text } = Typography;

// Mock Data
const mockMerchants = [
  {
    key: "1",
    merchantName: "Acme Corporation",
    merchantId: "mid_7f8sd9789fsa",
    externalId: "ext_acme_001",
    labels: "production, primary, enterprise",
    plan: "Enterprise",
    stripe: {
      status: "Active",
      connectionType: "Stripe Connect",
      merchantAccount: "acct_1234567890",
      apiKey: "sk_live_abcdef123456",
      onboardingDate: "2024-01-15",
    },
    payrix: {
      status: "Unconfigured",
      connectionType: "Payrix",
      merchantAccount: "",
      apiKey: "",
      onboardingDate: null,
    },
    jaris: {
      status: "Active",
      connectionType: "Jaris",
      onboardingDate: "2024-01-20",
      isManaged: true,
    },
  },
  {
    key: "2",
    merchantName: "Tech Solutions Inc",
    merchantId: "mid_9a2bc3def456",
    externalId: "ext_tech_002",
    labels: "staging, test",
    plan: "Professional",
    stripe: {
      status: "Pending",
      connectionType: "Stripe Connect",
      merchantAccount: "acct_pending123",
      apiKey: "sk_live_pending456",
      onboardingDate: "2024-02-20",
    },
    payrix: {
      status: "Active",
      connectionType: "Payrix",
      merchantAccount: "prx_tech_solutions",
      apiKey: "pk_live_xyz789",
      onboardingDate: "2024-01-10",
    },
    jaris: {
      status: "Pending",
      connectionType: "Jaris",
      onboardingDate: "2024-02-15",
      isManaged: true,
    },
  },
  {
    key: "3",
    merchantName: "Global Retail Co",
    merchantId: "mid_4g5h6j7k8l9m",
    externalId: "ext_retail_003",
    labels: "production, retail, international",
    plan: "Enterprise",
    stripe: {
      status: "Active",
      connectionType: "Stripe Connect",
      merchantAccount: "acct_retail_global",
      apiKey: "sk_live_retail123",
      onboardingDate: "2023-11-05",
    },
    payrix: {
      status: "Active",
      connectionType: "Payrix",
      merchantAccount: "prx_global_retail",
      apiKey: "pk_live_retail456",
      onboardingDate: "2023-12-01",
    },
    jaris: {
      status: "Active",
      connectionType: "Jaris",
      onboardingDate: "2023-11-15",
      isManaged: true,
    },
  },
  {
    key: "4",
    merchantName: "Startup Ventures LLC",
    merchantId: "mid_1z2x3c4v5b6n",
    externalId: "ext_startup_004",
    labels: "development",
    plan: "Starter",
    stripe: {
      status: "Requirements",
      connectionType: "Stripe Connect",
      merchantAccount: "",
      apiKey: "",
      onboardingDate: "2024-04-01",
      missingRequiredData: [
        "website",
        "address.postal",
        "address.city",
        "annualSaleVolume",
        "mcc",
        "owners[0].lastName",
        "owners[0].address.country",
        "owners[0].address.postal",
        "owners[0].ssn",
        "owners[0].dob",
        "owners[1].lastName",
        "owners[1].address.country",
        "owners[1].ssn",
        "owners[1].dob",
        "banking[0].routing",
        "banking[0].account",
      ],
      completedRequiredData: [
        "legalBusinessName",
        "businessType",
        "tin",
        "dateEstablished",
        "address.address",
        "address.region",
        "address.country",
        "averageTicket",
        "highTicket",
        "businessDescription",
        "owners[0].firstName",
        "owners[0].email",
        "owners[0].phone",
        "owners[0].businessTitle",
        "owners[0].ownershipPercent",
        "owners[0].significantResponsibility",
        "owners[0].politicallyExposed",
        "owners[0].address.address",
        "owners[0].address.city",
        "owners[0].address.region",
        "owners[1].firstName",
        "owners[1].email",
        "owners[1].phone",
        "owners[1].businessTitle",
        "owners[1].ownershipPercent",
        "owners[1].significantResponsibility",
        "owners[1].politicallyExposed",
        "owners[1].address.address",
        "owners[1].address.city",
        "owners[1].address.postal",
        "owners[1].address.region",
        "banking[0].accountType",
        "banking[0].primaryAccount",
        "banking[0].accountHolderName",
        "banking[0].bankName",
        "banking[0].branchName",
        "banking[0].currency",
        "connectionSpecificRequirements.tosDate",
        "connectionSpecificRequirements.tosIp",
        "connectionSpecificRequirements.serviceAgreement",
        "connectionSpecificRequirements.identityVerification",
        "connectionSpecificRequirements.tosVersion",
      ],
      missingCounts: {
        businessInformation: 15,
        owners: 30,
        banking: 8,
        connectionSpecificRequirements: 5
      }
    },
    payrix: {
      status: "Unconfigured",
      connectionType: "Payrix",
      merchantAccount: "",
      apiKey: "",
      onboardingDate: null,
    },
    jaris: {
      status: "Unconfigured",
      connectionType: "Jaris",
      onboardingDate: null,
      isManaged: true,
    },
  },
  {
    key: "5",
    merchantName: "E-Commerce Plus",
    merchantId: "mid_7q8w9e0r1t2y",
    externalId: "ext_ecomm_005",
    labels: "production, ecommerce",
    plan: "Professional",
    stripe: {
      status: "Active",
      connectionType: "Stripe Connect",
      merchantAccount: "acct_ecommerce_plus",
      apiKey: "sk_live_ecomm789",
      onboardingDate: "2024-03-01",
    },
    payrix: {
      status: "Pending",
      connectionType: "Payrix",
      merchantAccount: "prx_ecommerce",
      apiKey: "pk_live_pending123",
      onboardingDate: "2024-03-15",
    },
    jaris: {
      status: "Active",
      connectionType: "Jaris",
      onboardingDate: "2024-03-10",
      isManaged: true,
    },
  },
  {
    key: "6",
    merchantName: "New Merchant Inc",
    merchantId: "mid_8n9m0k1j2h3g",
    externalId: "ext_new_006",
    labels: "new, onboarding",
    plan: "Starter",
    stripe: {
      status: "Requirements",
      connectionType: "Stripe Connect",
      merchantAccount: "",
      apiKey: "",
      onboardingDate: "2024-04-15",
      missingRequiredData: [
        // Business Information - 0% complete (all 15 missing)
        "website",
        "legalBusinessName",
        "businessType",
        "tin",
        "dateEstablished",
        "address.address",
        "address.city",
        "address.region",
        "address.postal",
        "address.country",
        "annualSaleVolume",
        "averageTicket",
        "highTicket",
        "mcc",
        "businessDescription",
        // Owner Information - 4 owners with varying completion
        "owners[0].lastName",
        "owners[0].address.postal",
        "owners[0].address.country",
        "owners[0].ssn",
        "owners[0].dob",
        "owners[1].firstName",
        "owners[1].lastName",
        "owners[1].email",
        "owners[1].phone",
        "owners[1].address.address",
        "owners[1].address.city",
        "owners[1].ssn",
        "owners[1].dob",
        "owners[2].firstName",
        "owners[2].lastName",
        "owners[2].email",
        "owners[2].phone",
        "owners[2].address.address",
        "owners[2].ssn",
        "owners[2].dob",
        "owners[3].lastName",
        "owners[3].email",
        "owners[3].ssn",
        // Banking Information - ~25% complete (6 of 8 missing)
        "banking[0].routing",
        "banking[0].account",
        "banking[0].accountHolderName",
        "banking[0].bankName",
        "banking[0].branchName",
        "banking[0].currency",
        // Connection Requirements - 0 missing (100% complete)
      ],
      completedRequiredData: [
        // Business Information - 0 completed (RED - 0%)
        // Owner Information - 4 owners with varying completion
        "owners[0].firstName",
        "owners[0].email",
        "owners[0].phone",
        "owners[0].businessTitle",
        "owners[0].ownershipPercent",
        "owners[0].address.address",
        "owners[0].address.city",
        "owners[0].address.region",
        "owners[0].politicallyExposed",
        "owners[0].significantResponsibility",
        "owners[1].businessTitle",
        "owners[1].ownershipPercent",
        "owners[1].significantResponsibility",
        "owners[1].politicallyExposed",
        "owners[1].address.region",
        "owners[1].address.postal",
        "owners[1].address.country",
        "owners[2].businessTitle",
        "owners[2].ownershipPercent",
        "owners[2].politicallyExposed",
        "owners[2].significantResponsibility",
        "owners[2].address.city",
        "owners[2].address.region",
        "owners[2].address.postal",
        "owners[2].address.country",
        "owners[3].firstName",
        "owners[3].phone",
        "owners[3].businessTitle",
        "owners[3].ownershipPercent",
        "owners[3].address.address",
        "owners[3].address.city",
        "owners[3].address.region",
        "owners[3].address.postal",
        "owners[3].address.country",
        "owners[3].politicallyExposed",
        "owners[3].significantResponsibility",
        "owners[3].dob",
        // Banking Information - 2 completed (YELLOW - 25%)
        "banking[0].accountType",
        "banking[0].primaryAccount",
        // Connection Requirements - 5 completed (GREEN - 100%)
        "connectionSpecificRequirements.tosDate",
        "connectionSpecificRequirements.tosIp",
        "connectionSpecificRequirements.serviceAgreement",
        "connectionSpecificRequirements.identityVerification",
        "connectionSpecificRequirements.tosVersion",
      ],
      missingCounts: {
        businessInformation: 15,
        owners: 60,
        banking: 8,
        connectionSpecificRequirements: 5
      }
    },
    payrix: {
      status: "Unconfigured",
      connectionType: "Payrix",
      merchantAccount: "",
      apiKey: "",
      onboardingDate: null,
    },
    jaris: {
      status: "Unconfigured",
      connectionType: "Jaris",
      onboardingDate: null,
      isManaged: true,
    },
  },
];

const MerchantsTable = () => {
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedConnection, setSelectedConnection] = useState(null);
  const [merchants, setMerchants] = useState(mockMerchants);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [selectedMenuKey, setSelectedMenuKey] = useState("merchants");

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

  const openDrawerWithConnection = (merchant, connectionType) => {
    const connection = merchant[connectionType.toLowerCase()];
    setSelectedConnection({
      ...connection,
      merchantName: merchant.merchantName,
      merchantId: merchant.merchantId,
      externalId: merchant.externalId,
      labels: merchant.labels,
      plan: merchant.plan,
      merchantKey: merchant.key,
      connectionTypeKey: connectionType.toLowerCase(),
    });
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    setSelectedConnection(null);
  };

  const updateConnectionData = (newData) => {
    setMerchants((prevMerchants) =>
      prevMerchants.map((merchant) => {
        if (merchant.key === newData.merchantKey) {
          return {
            ...merchant,
            [newData.connectionTypeKey]: {
              ...merchant[newData.connectionTypeKey],
              status: newData.status,
              merchantAccount: newData.merchantAccount,
              apiKey: newData.apiKey,
            },
          };
        }
        return merchant;
      })
    );
    setSelectedConnection(newData);
  };

  const columns = [
    {
      title: "Merchant Name",
      dataIndex: "merchantName",
      key: "merchantName",
      fixed: "left",
      width: 200,
    },
    {
      title: "Merchant ID",
      dataIndex: "merchantId",
      key: "merchantId",
      width: 180,
    },
    {
      title: "External ID",
      dataIndex: "externalId",
      key: "externalId",
      width: 150,
    },
    {
      title: "Labels",
      dataIndex: "labels",
      key: "labels",
      width: 250,
      render: (labels) => (
        <Space size="small" wrap={false}>
          {labels.split(",").map((label, index) => (
            <Tag key={index}>{label.trim()}</Tag>
          ))}
        </Space>
      ),
    },
    {
      title: "Plan",
      dataIndex: "plan",
      key: "plan",
      width: 120,
      render: (plan) => (
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            // TODO: Navigate to plan details
            console.log("Plan clicked:", plan);
          }}
          style={{
            color: "#4013be",
            textDecoration: "none",
            fontWeight: 500,
          }}
          onMouseEnter={(e) => (e.currentTarget.style.textDecoration = "underline")}
          onMouseLeave={(e) => (e.currentTarget.style.textDecoration = "none")}
        >
          {plan}
        </a>
      ),
    },
    {
      title: (
        <Space align="center" size={8}>
          <div
            style={{
              width: 20,
              height: 20,
              borderRadius: "4px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "#fff",
              border: "1px solid #e8e8e8",
              fontSize: "12px",
              fontWeight: "bold",
              color: "#635BFF",
            }}
          >
            S
          </div>
          <span>Stripe Connect</span>
        </Space>
      ),
      key: "stripe",
      width: 150,
      render: (_, record) => {
        const requirementsCount = record.stripe.missingRequiredData?.length || 0;
        return (
          <Tag
            color={getStatusColor(record.stripe.status)}
            style={{ cursor: "pointer" }}
            onClick={() => openDrawerWithConnection(record, "stripe")}
          >
            {record.stripe.status}
            {record.stripe.status === "Requirements" && requirementsCount > 0 && (
              <span
                style={{
                  marginLeft: 8,
                  backgroundColor: "#fff",
                  color: "#cf1322",
                  padding: "0px 5px",
                  borderRadius: "10px",
                  fontSize: "11px",
                  fontWeight: "bold",
                  border: "1px solid #ff4d4f",
                }}
              >
                {requirementsCount}
              </span>
            )}
          </Tag>
        );
      },
    },
    {
      title: (
        <Space align="center" size={8}>
          <div
            style={{
              width: 20,
              height: 20,
              borderRadius: "4px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "#fff",
              border: "1px solid #e8e8e8",
              fontSize: "12px",
              fontWeight: "bold",
              color: "#00A3E0",
            }}
          >
            P
          </div>
          <span>Payrix</span>
        </Space>
      ),
      key: "payrix",
      width: 150,
      render: (_, record) => {
        const requirementsCount = record.payrix.missingRequiredData?.length || 0;
        return (
          <Tag
            color={getStatusColor(record.payrix.status)}
            style={{ cursor: "pointer" }}
            onClick={() => openDrawerWithConnection(record, "payrix")}
          >
            {record.payrix.status}
            {record.payrix.status === "Requirements" && requirementsCount > 0 && (
              <span
                style={{
                  marginLeft: 8,
                  backgroundColor: "#fff",
                  color: "#cf1322",
                  padding: "0px 5px",
                  borderRadius: "10px",
                  fontSize: "11px",
                  fontWeight: "bold",
                  border: "1px solid #ff4d4f",
                }}
              >
                {requirementsCount}
              </span>
            )}
          </Tag>
        );
      },
    },
    {
      title: (
        <Space align="center" size={8}>
          <div
            style={{
              width: 20,
              height: 20,
              borderRadius: "4px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "#fff",
              border: "1px solid #e8e8e8",
              fontSize: "12px",
              fontWeight: "bold",
              color: "#10b981",
            }}
          >
            J
          </div>
          <span>Jaris</span>
        </Space>
      ),
      key: "jaris",
      width: 150,
      render: (_, record) => {
        const requirementsCount = record.jaris.missingRequiredData?.length || 0;
        return (
          <Tag
            color={getStatusColor(record.jaris.status)}
            style={{ cursor: "pointer" }}
            onClick={() => openDrawerWithConnection(record, "jaris")}
          >
            {record.jaris.status}
            {record.jaris.status === "Requirements" && requirementsCount > 0 && (
              <span
                style={{
                  marginLeft: 8,
                  backgroundColor: "#fff",
                  color: "#cf1322",
                  padding: "0px 5px",
                  borderRadius: "10px",
                  fontSize: "11px",
                  fontWeight: "bold",
                  border: "1px solid #ff4d4f",
                }}
              >
                {requirementsCount}
              </span>
            )}
          </Tag>
        );
      },
    },
  ];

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
          alignItems: "center",
          justifyContent: "space-between",
          position: "sticky",
          top: 0,
          zIndex: 1000,
        }}
      >
        <Title level={2} style={{ color: "white", margin: 0 }}>
          Merchant Connections
        </Title>

        <Space align="center" size="large">
          <Space align="center">
            {isAdminMode ? (
              <CrownOutlined style={{ color: "#ffd700", fontSize: "18px" }} />
            ) : (
              <UserOutlined style={{ color: "white", fontSize: "18px" }} />
            )}
            <Text style={{ color: "white", marginRight: 8 }}>
              {isAdminMode ? "Admin Mode" : "User Mode"}
            </Text>
            <Switch
              checked={isAdminMode}
              onChange={setIsAdminMode}
              checkedChildren="Admin"
              unCheckedChildren="User"
            />
          </Space>
          <Avatar
            style={{
              backgroundColor: "#fff",
              color: "#4013be",
            }}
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
            display: "flex",
            flexDirection: "column",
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
              flex: 1,
            }}
            items={menuItems}
          />

          <div
            style={{
              padding: "16px",
              borderTop: "1px solid #f0f0f0",
              backgroundColor: "#fafafa",
              fontSize: "12px",
            }}
          >
            <div style={{ marginBottom: "12px" }}>
              <Text strong style={{ fontSize: "13px", color: "#4013be" }}>
                Testing Guide
              </Text>
            </div>
            <div style={{ marginBottom: "8px" }}>
              <Text style={{ fontSize: "11px", color: "#8c8c8c" }}>
                <strong>Simulate validation failure:</strong>
              </Text>
            </div>
            <div style={{ marginBottom: "12px" }}>
              <Text style={{ fontSize: "11px", color: "#595959" }}>
                In Edit Credentials modal, use "invalid" in merchant account or API key to trigger error
              </Text>
            </div>
            <div style={{ marginBottom: "8px" }}>
              <Text style={{ fontSize: "11px", color: "#8c8c8c" }}>
                <strong>Status transitions:</strong>
              </Text>
            </div>
            <div>
              <Text style={{ fontSize: "11px", color: "#595959" }}>
                • Unconfigured → Active<br />
                • Requirements → Pending<br />
                • Use Admin Mode for status changes
              </Text>
            </div>
          </div>
        </Sider>

        <Layout style={{ padding: "0" }}>
          <Content style={{ padding: "30px", background: "#f5f5f5", minHeight: "calc(100vh - 64px)" }}>
            <div style={{ background: "#fff", padding: "24px", borderRadius: "8px" }}>
              <Table
                columns={columns}
                dataSource={merchants}
                pagination={{
                  pageSize: 10,
                  showSizeChanger: true,
                  showTotal: (total) => `Total ${total} merchants`,
                }}
                scroll={{ x: 1200 }}
              />
            </div>
          </Content>
        </Layout>
      </Layout>

      <ConnectionDrawer
        open={drawerOpen}
        onClose={closeDrawer}
        connectionData={selectedConnection}
        onUpdate={updateConnectionData}
        navigate={navigate}
        isAdminMode={isAdminMode}
      />
    </Layout>
  );
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<MerchantsTable />} />
        <Route path="/connections" element={<Connections />} />
        <Route
          path="/merchant/:merchantKey/:connectionType"
          element={<MerchantDetailsPage merchants={mockMerchants} />}
        />
      </Routes>
    </Router>
  );
}

export default App;
