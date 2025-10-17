import React, { useState, useEffect } from "react";
import {
  Drawer,
  Form,
  Input,
  Select,
  Button,
  Space,
  Divider,
  Dropdown,
  Modal,
  message,
  Typography,
  Row,
  Col,
  Tag,
  Collapse,
  Spin,
  Progress,
} from "antd";
import {
  MoreOutlined,
  ExclamationCircleOutlined,
  RightOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
} from "@ant-design/icons";

const { Title, Text } = Typography;
const { Option } = Select;

// Theme Constants
const THEME = {
  primaryColor: "#4013be",
  warningColor: "#faad14",
  whiteColor: "#fff",
  modalContentOffset: "28px",
};

// Button Style Helpers
const getPurpleButtonProps = () => ({
  style: {
    backgroundColor: THEME.primaryColor,
    borderColor: THEME.primaryColor,
    color: THEME.whiteColor,
  },
});

// Modal Title Component
const ModalTitleWithIcon = ({ icon, children }) => (
  <Space>
    {React.cloneElement(icon, {
      style: { color: THEME.warningColor, fontSize: "20px" },
    })}
    <span>{children}</span>
  </Space>
);

const ConnectionDrawer = ({
  open,
  onClose,
  connectionData = {},
  onUpdate,
  navigate,
  isAdminMode = false,
}) => {
  const [form] = Form.useForm();
  const [changeStatusModalOpen, setChangeStatusModalOpen] = useState(false);
  const [resetConnectionModalOpen, setResetConnectionModalOpen] =
    useState(false);
  const [viewOnboardingModalOpen, setViewOnboardingModalOpen] = useState(false);
  const [statusForm] = Form.useForm();
  const [isSaving, setIsSaving] = useState(false);
  const [merchantDetailsCollapsed, setMerchantDetailsCollapsed] =
    useState(true);
  const [credentialError, setCredentialError] = useState("");
  const [isEditMode, setIsEditMode] = useState(false);
  const [editedMerchantAccount, setEditedMerchantAccount] = useState("");
  const [editedApiKey, setEditedApiKey] = useState("");
  const [showCompletedByCategory, setShowCompletedByCategory] = useState({});
  const [expandedEntities, setExpandedEntities] = useState({});

  useEffect(() => {
    if (connectionData) {
      form.setFieldsValue(connectionData);
      statusForm.setFieldsValue({ status: connectionData.status });
    }
  }, [connectionData, form, statusForm]);

  const handleEditCredentials = () => {
    setEditedMerchantAccount(connectionData?.merchantAccount || "");
    setEditedApiKey(""); // Always require re-entry of API key for security
    setCredentialError(""); // Clear any previous errors
    setIsEditMode(true);
  };

  const handleCancelEdit = () => {
    if (
      editedMerchantAccount !== (connectionData?.merchantAccount || "") ||
      editedApiKey
    ) {
      if (
        window.confirm(
          "You have unsaved changes. Are you sure you want to cancel?"
        )
      ) {
        setIsEditMode(false);
        setCredentialError("");
        setEditedMerchantAccount("");
        setEditedApiKey("");
      }
    } else {
      setIsEditMode(false);
      setCredentialError("");
    }
  };

  const handleCredentialsSave = () => {
    // Validate fields
    if (!editedMerchantAccount || !editedApiKey) {
      setCredentialError("All credential fields are required.");
      return;
    }

    setIsSaving(true);
    // Simulate API call with delay
    setTimeout(() => {
      // Simulate validation failure - use "invalid" in either field to trigger failure
      if (
        editedMerchantAccount.toLowerCase().includes("invalid") ||
        editedApiKey.toLowerCase().includes("invalid")
      ) {
        setIsSaving(false);
        setCredentialError(
          "Credential verification failed. The provided credential set is invalid. Please verify all values and try again."
        );
        message.error("Credential verification failed: Invalid credentials");
        return;
      }

      // Clear any previous errors on successful validation
      setCredentialError("");

      // Determine the new status based on current state
      let newStatus = connectionData.status;

      // If currently Unconfigured, change to Active when credentials are added
      if (connectionData.status === "Unconfigured") {
        newStatus = "Active";
      }
      // If in Requirements status, change to Pending (credentials configured but requirements remain)
      else if (connectionData.status === "Requirements") {
        newStatus = "Pending";
      }

      const updatedData = {
        ...connectionData,
        merchantAccount: editedMerchantAccount,
        apiKey: editedApiKey,
        status: newStatus,
      };
      onUpdate(updatedData);
      message.success("Credentials verified and saved successfully");
      setIsEditMode(false);
      setEditedMerchantAccount("");
      setEditedApiKey("");
      setIsSaving(false);
    }, 800);
  };

  const handleChangeStatus = () => {
    setChangeStatusModalOpen(true);
  };

  const handleStatusSave = () => {
    statusForm
      .validateFields()
      .then((values) => {
        setIsSaving(true);
        setTimeout(() => {
          const updatedData = { ...connectionData, status: values.status };
          onUpdate(updatedData);
          message.success("Status changed successfully");
          setChangeStatusModalOpen(false);
          setIsSaving(false);
        }, 500);
      })
      .catch((error) => {
        console.error("Validation failed:", error);
        message.error("Please select a valid status");
      });
  };

  const handleResetConnection = () => {
    setResetConnectionModalOpen(true);
  };

  const handleViewOnboardingData = () => {
    setViewOnboardingModalOpen(true);
  };

  const handleResetConfirm = () => {
    setIsSaving(true);
    setTimeout(() => {
      const updatedData = {
        ...connectionData,
        status: "Unconfigured",
        merchantAccount: "",
        apiKey: "",
      };
      onUpdate(updatedData);
      message.success("Connection reset successfully");
      setResetConnectionModalOpen(false);
      setIsSaving(false);
    }, 500);
  };

  const handleViewMerchantDetails = () => {
    if (
      navigate &&
      connectionData?.merchantKey &&
      connectionData?.connectionTypeKey
    ) {
      navigate(
        `/merchant/${connectionData.merchantKey}/${connectionData.connectionTypeKey}`
      );
    }
  };

  const menuItems = [
    {
      key: "change-status",
      label: "Change Status",
      onClick: handleChangeStatus,
    },
    {
      key: "reset-connection",
      label: "Reset Connection",
      onClick: handleResetConnection,
    },
  ];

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

  const formatFieldName = (field) => {
    // Convert camelCase to Title Case with spaces
    return field
      .replace(/([A-Z])/g, " $1")
      .replace(/^./, (str) => str.toUpperCase())
      .replace(/\./g, " > ");
  };

  const groupRequirements = (
    missingRequiredData,
    missingCounts,
    completedRequiredData
  ) => {
    const groupedMissing = {
      business: [],
      owners: {},
      banking: {},
      connection: [],
    };

    const groupedCompleted = {
      business: [],
      owners: {},
      banking: {},
      connection: [],
    };

    // Group missing requirements by category
    missingRequiredData?.forEach((field) => {
      if (field.startsWith("owners[")) {
        const match = field.match(/owners\[(\d+)\]\.(.*)/);
        if (match) {
          const ownerIndex = parseInt(match[1]);
          const ownerField = match[2];
          if (!groupedMissing.owners[ownerIndex]) {
            groupedMissing.owners[ownerIndex] = [];
          }
          groupedMissing.owners[ownerIndex].push(formatFieldName(ownerField));
        }
      } else if (field.startsWith("banking[")) {
        const match = field.match(/banking\[(\d+)\]\.(.*)/);
        if (match) {
          const bankIndex = parseInt(match[1]);
          const bankField = match[2];
          if (!groupedMissing.banking[bankIndex]) {
            groupedMissing.banking[bankIndex] = [];
          }
          groupedMissing.banking[bankIndex].push(formatFieldName(bankField));
        }
      } else if (field.startsWith("connectionSpecificRequirements.")) {
        groupedMissing.connection.push(
          formatFieldName(field.replace("connectionSpecificRequirements.", ""))
        );
      } else {
        groupedMissing.business.push(formatFieldName(field));
      }
    });

    // Group completed requirements by category
    completedRequiredData?.forEach((field) => {
      if (field.startsWith("owners[")) {
        const match = field.match(/owners\[(\d+)\]\.(.*)/);
        if (match) {
          const ownerIndex = parseInt(match[1]);
          const ownerField = match[2];
          if (!groupedCompleted.owners[ownerIndex]) {
            groupedCompleted.owners[ownerIndex] = [];
          }
          groupedCompleted.owners[ownerIndex].push(formatFieldName(ownerField));
        }
      } else if (field.startsWith("banking[")) {
        const match = field.match(/banking\[(\d+)\]\.(.*)/);
        if (match) {
          const bankIndex = parseInt(match[1]);
          const bankField = match[2];
          if (!groupedCompleted.banking[bankIndex]) {
            groupedCompleted.banking[bankIndex] = [];
          }
          groupedCompleted.banking[bankIndex].push(formatFieldName(bankField));
        }
      } else if (field.startsWith("connectionSpecificRequirements.")) {
        groupedCompleted.connection.push(
          formatFieldName(field.replace("connectionSpecificRequirements.", ""))
        );
      } else {
        groupedCompleted.business.push(formatFieldName(field));
      }
    });

    const categories = [];

    // Business Information
    if (missingCounts?.businessInformation > 0) {
      categories.push({
        key: "business",
        label: "Business Information",
        missing: groupedMissing.business,
        completed: groupedCompleted.business,
        total: missingCounts.businessInformation,
      });
    }

    // Owner Information (consolidate all owners)
    if (missingCounts?.owners > 0) {
      const allOwnerIndices = new Set([
        ...Object.keys(groupedMissing.owners),
        ...Object.keys(groupedCompleted.owners),
      ]);
      const sortedIndices = Array.from(allOwnerIndices).sort();

      const allOwnerFields = [];
      sortedIndices.forEach((index) => {
        allOwnerFields.push({
          owner: parseInt(index) + 1,
          missing: groupedMissing.owners[index] || [],
          completed: groupedCompleted.owners[index] || [],
        });
      });

      categories.push({
        key: "owners",
        label: "Owner Information",
        items: allOwnerFields,
        total: missingCounts.owners,
        isMultiEntity: true,
      });
    }

    // Banking Information
    if (missingCounts?.banking > 0) {
      const allBankIndices = new Set([
        ...Object.keys(groupedMissing.banking),
        ...Object.keys(groupedCompleted.banking),
      ]);
      const sortedIndices = Array.from(allBankIndices).sort();

      const allBankFields = [];
      sortedIndices.forEach((index) => {
        allBankFields.push({
          bank: parseInt(index) + 1,
          missing: groupedMissing.banking[index] || [],
          completed: groupedCompleted.banking[index] || [],
        });
      });

      categories.push({
        key: "banking",
        label: "Banking Information",
        items: allBankFields,
        total: missingCounts.banking,
        isMultiEntity: sortedIndices.length > 0,
      });
    }

    // Connection Specific Requirements
    if (missingCounts?.connectionSpecificRequirements > 0) {
      categories.push({
        key: "connection",
        label: "Connection Requirements",
        missing: groupedMissing.connection,
        completed: groupedCompleted.connection,
        total: missingCounts.connectionSpecificRequirements,
      });
    }

    return categories;
  };

  return (
    <>
      <Drawer
        title={
          <Space style={{ width: "100%", justifyContent: "space-between" }}>
            <Title level={4} style={{ margin: 0, color: THEME.primaryColor }}>
              Merchant Connection
            </Title>
            {isAdminMode && (
              <Dropdown
                menu={{ items: menuItems }}
                trigger={["click"]}
                placement="bottomRight"
              >
                <Button
                  type="text"
                  icon={<MoreOutlined />}
                  style={{
                    fontSize: "20px",
                    color: "#8c8c8c",
                    padding: "4px 8px",
                  }}
                />
              </Dropdown>
            )}
          </Space>
        }
        placement="right"
        onClose={onClose}
        open={open}
        width={650}
      >
        <div>
          <div
            style={{
              backgroundColor: "#f9f9f9",
              borderRadius: "6px",
              padding: "12px 16px",
              marginBottom: "20px",
              border: "1px solid #e8e8e8",
              cursor: "pointer",
              transition: "background-color 0.2s",
            }}
            onClick={() =>
              setMerchantDetailsCollapsed(!merchantDetailsCollapsed)
            }
            onMouseEnter={(e) =>
              (e.currentTarget.style.backgroundColor = "#f5f5f5")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.backgroundColor = "#f9f9f9")
            }
          >
            <Space style={{ width: "100%", justifyContent: "space-between" }}>
              <Space size="middle">
                <Text strong style={{ fontSize: "15px", color: "#262626" }}>
                  {connectionData?.merchantName || "N/A"}
                </Text>
                <Text type="secondary" style={{ fontSize: "13px" }}>
                  {connectionData?.merchantId || "N/A"}
                </Text>
              </Space>
              <RightOutlined
                style={{
                  fontSize: "12px",
                  color: "#8c8c8c",
                  transform: merchantDetailsCollapsed
                    ? "rotate(0deg)"
                    : "rotate(90deg)",
                  transition: "transform 0.2s",
                }}
              />
            </Space>

            {!merchantDetailsCollapsed && (
              <div
                style={{
                  marginTop: "16px",
                  paddingTop: "12px",
                  borderTop: "1px solid #e8e8e8",
                }}
              >
                <Space
                  direction="vertical"
                  size="small"
                  style={{ width: "100%" }}
                >
                  <Row gutter={16}>
                    <Col span={8}>
                      <Text type="secondary" style={{ fontSize: "13px" }}>
                        Plan:
                      </Text>
                    </Col>
                    <Col span={16}>
                      <a
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          // TODO: Navigate to plan details
                          console.log("Plan clicked:", connectionData?.plan);
                        }}
                        style={{
                          color: THEME.primaryColor,
                          textDecoration: "none",
                          fontWeight: 500,
                          fontSize: "13px",
                        }}
                        onMouseEnter={(e) =>
                          (e.currentTarget.style.textDecoration = "underline")
                        }
                        onMouseLeave={(e) =>
                          (e.currentTarget.style.textDecoration = "none")
                        }
                      >
                        {connectionData?.plan || "N/A"}
                      </a>
                    </Col>
                  </Row>

                  <Row gutter={16}>
                    <Col span={8}>
                      <Text type="secondary" style={{ fontSize: "13px" }}>
                        External ID:
                      </Text>
                    </Col>
                    <Col span={16}>
                      <Text style={{ fontSize: "13px" }}>
                        {connectionData?.externalId || "N/A"}
                      </Text>
                    </Col>
                  </Row>

                  <Row gutter={16}>
                    <Col span={8}>
                      <Text type="secondary" style={{ fontSize: "13px" }}>
                        Labels:
                      </Text>
                    </Col>
                    <Col span={16}>
                      <Space size="small" wrap>
                        {connectionData?.labels ? (
                          connectionData.labels
                            .split(",")
                            .map((label, index) => (
                              <Tag key={index} style={{ fontSize: "12px" }}>
                                {label.trim()}
                              </Tag>
                            ))
                        ) : (
                          <Text type="secondary" style={{ fontSize: "13px" }}>
                            None
                          </Text>
                        )}
                      </Space>
                    </Col>
                  </Row>
                </Space>

                <Button
                  type="link"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleViewMerchantDetails();
                  }}
                  style={{
                    marginTop: "8px",
                    padding: 0,
                    height: "auto",
                    fontSize: "13px",
                    color: THEME.primaryColor,
                  }}
                >
                  View full merchant details →
                </Button>
              </div>
            )}
          </div>

          <div
            style={{
              backgroundColor: "#fafafa",
              borderRadius: "8px",
              padding: "16px",
              border: "1px solid #e8e8e8",
            }}
          >
            <Space align="center" style={{ marginBottom: 8 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: "6px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor:
                    connectionData?.connectionType?.toLowerCase() === "stripe"
                      ? "#635BFF"
                      : connectionData?.connectionType?.toLowerCase() ===
                        "payrix"
                      ? "#00A3E0"
                      : "#10b981",
                  fontSize: "18px",
                  fontWeight: "bold",
                  color: "#fff",
                }}
              >
                {connectionData?.connectionType?.charAt(0) || "C"}
              </div>
              <Title
                level={5}
                style={{
                  margin: 0,
                  color: THEME.primaryColor,
                }}
              >
                {connectionData?.connectionType || "Connection"}
              </Title>
            </Space>
            <div
              style={{
                borderBottom: `2px solid ${THEME.primaryColor}`,
                marginBottom: 16,
                paddingBottom: 8,
              }}
            />

            <Space direction="vertical" size="small" style={{ width: "100%" }}>
              <Row align="middle" gutter={16}>
                <Col span={8}>
                  <Text strong>Status:</Text>
                </Col>
                <Col span={16}>
                  <Tag
                    color={getStatusColor(connectionData?.status)}
                    style={{
                      cursor: isAdminMode ? "pointer" : "default",
                      transition: "opacity 0.2s",
                    }}
                    onClick={isAdminMode ? handleChangeStatus : undefined}
                    onMouseEnter={(e) => {
                      if (isAdminMode) e.currentTarget.style.opacity = 0.8;
                    }}
                    onMouseLeave={(e) => {
                      if (isAdminMode) e.currentTarget.style.opacity = 1;
                    }}
                  >
                    {connectionData?.status || "Unknown"}
                    {connectionData?.status === "Requirements" &&
                      connectionData?.missingRequiredData?.length > 0 && (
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
                          {connectionData.missingRequiredData.length}
                        </span>
                      )}
                  </Tag>
                </Col>
              </Row>

              {connectionData?.isManaged ? (
                <Row align="middle" gutter={16}>
                  <Col span={24}>
                    <div
                      style={{
                        marginTop: "12px",
                        padding: "12px",
                        backgroundColor: "#f6ffed",
                        border: "1px solid #b7eb8f",
                        borderRadius: "6px",
                        fontSize: "13px",
                        color: "#389e0d",
                      }}
                    >
                      <Space
                        direction="vertical"
                        size="small"
                        style={{ width: "100%" }}
                      >
                        <Text
                          style={{
                            fontSize: "13px",
                            color: "#389e0d",
                            fontWeight: 600,
                          }}
                        >
                          ✓ Managed Connection
                        </Text>
                        <Text style={{ fontSize: "13px", color: "#389e0d" }}>
                          {connectionData?.connectionType} credentials are
                          automatically assigned during the merchant onboarding
                          process and cannot be configured manually.
                        </Text>
                        {connectionData?.status === "Unconfigured" && (
                          <Text
                            style={{
                              fontSize: "13px",
                              color: "#389e0d",
                              marginTop: "4px",
                            }}
                          >
                            Complete the onboarding flow to activate this
                            connection.
                          </Text>
                        )}
                      </Space>
                    </div>
                  </Col>
                </Row>
              ) : (
                <>
                  {credentialError && (
                    <Row align="middle" gutter={16}>
                      <Col span={24}>
                        <div
                          style={{
                            marginTop: "12px",
                            padding: "12px",
                            backgroundColor: "#fff2f0",
                            border: "1px solid #ffccc7",
                            borderRadius: "6px",
                            color: "#cf1322",
                          }}
                        >
                          <Space>
                            <ExclamationCircleOutlined
                              style={{ color: "#ff4d4f" }}
                            />
                            <Text
                              style={{ color: "#cf1322", fontSize: "13px" }}
                            >
                              {credentialError}
                            </Text>
                          </Space>
                        </div>
                      </Col>
                    </Row>
                  )}

                  <Row align="middle" gutter={16}>
                    <Col span={8}>
                      <Text strong>Merchant Account:</Text>
                    </Col>
                    <Col span={16}>
                      {isEditMode ? (
                        <Input
                          value={editedMerchantAccount}
                          onChange={(e) =>
                            setEditedMerchantAccount(e.target.value)
                          }
                          placeholder="Enter merchant account"
                          disabled={isSaving}
                          style={{
                            fontFamily: "monospace",
                            fontSize: "13px",
                          }}
                        />
                      ) : connectionData?.merchantAccount ? (
                        <div
                          style={{
                            backgroundColor: "#fafafa",
                            border: "1px solid #e8e8e8",
                            padding: "6px 12px",
                            borderRadius: "6px",
                            fontSize: "13px",
                            fontFamily: "monospace",
                            color: "#262626",
                            display: "inline-block",
                          }}
                        >
                          {connectionData.merchantAccount}
                        </div>
                      ) : (
                        <Text
                          type="secondary"
                          italic
                          style={{ fontSize: "13px" }}
                        >
                          Not configured
                        </Text>
                      )}
                    </Col>
                  </Row>

                  <Row align="middle" gutter={16}>
                    <Col span={8}>
                      <Text strong>API Key:</Text>
                    </Col>
                    <Col span={16}>
                      {isEditMode ? (
                        <Input.Password
                          value={editedApiKey}
                          onChange={(e) => setEditedApiKey(e.target.value)}
                          placeholder="Enter API key"
                          disabled={isSaving}
                          style={{
                            fontFamily: "monospace",
                            fontSize: "13px",
                          }}
                        />
                      ) : connectionData?.apiKey ? (
                        <div
                          style={{
                            backgroundColor: "#fafafa",
                            border: "1px solid #e8e8e8",
                            padding: "6px 12px",
                            borderRadius: "6px",
                            fontSize: "13px",
                            fontFamily: "monospace",
                            color: "#262626",
                            letterSpacing: "1px",
                            display: "inline-block",
                          }}
                        >
                          {"••••••••••••" + connectionData.apiKey.slice(-4)}
                        </div>
                      ) : (
                        <Text
                          type="secondary"
                          italic
                          style={{ fontSize: "13px" }}
                        >
                          Not configured
                        </Text>
                      )}
                    </Col>
                  </Row>

                  {isEditMode && (
                    <Row align="middle" gutter={16}>
                      <Col span={24}>
                        <Text type="secondary" style={{ fontSize: "12px" }}>
                          All credential fields will be verified as a set before
                          saving
                        </Text>
                      </Col>
                    </Row>
                  )}
                </>
              )}
            </Space>

            {!connectionData?.isManaged &&
              !isEditMode &&
              (!connectionData?.merchantAccount || !connectionData?.apiKey) && (
                <div
                  style={{
                    marginTop: "16px",
                    padding: "12px",
                    backgroundColor: "#e6f7ff",
                    border: "1px solid #91d5ff",
                    borderRadius: "6px",
                    fontSize: "13px",
                    color: "#0050b3",
                  }}
                >
                  <Text style={{ fontSize: "13px", color: "#0050b3" }}>
                    {connectionData?.status === "Requirements"
                      ? `💡 Complete onboarding or configure the ${
                          connectionData?.connectionType || "connection"
                        } credentials to activate this merchant connection`
                      : `💡 Configure the ${
                          connectionData?.connectionType || "connection"
                        } credentials below to activate this merchant connection`}
                  </Text>
                </div>
              )}

            {!connectionData?.isManaged && (
              <Space style={{ marginTop: "16px", width: "100%" }}>
                {isEditMode ? (
                  <>
                    <Button
                      type="primary"
                      onClick={handleCredentialsSave}
                      loading={isSaving}
                      style={{
                        backgroundColor: THEME.primaryColor,
                        borderColor: THEME.primaryColor,
                        fontWeight: 600,
                        flex: 1,
                      }}
                    >
                      {isSaving ? "Verifying..." : "Save Changes"}
                    </Button>
                    <Button
                      onClick={handleCancelEdit}
                      disabled={isSaving}
                      style={{ flex: 1 }}
                    >
                      Cancel
                    </Button>
                  </>
                ) : (
                  <Button
                    onClick={handleEditCredentials}
                    type={
                      connectionData?.status === "Unconfigured" ||
                      !connectionData?.merchantAccount ||
                      !connectionData?.apiKey
                        ? "primary"
                        : "default"
                    }
                    style={{
                      width: "100%",
                      backgroundColor:
                        connectionData?.status === "Unconfigured" ||
                        !connectionData?.merchantAccount ||
                        !connectionData?.apiKey
                          ? THEME.primaryColor
                          : "#fff",
                      borderColor: THEME.primaryColor,
                      color:
                        connectionData?.status === "Unconfigured" ||
                        !connectionData?.merchantAccount ||
                        !connectionData?.apiKey
                          ? "#fff"
                          : THEME.primaryColor,
                      fontWeight: 600,
                    }}
                  >
                    {connectionData?.status === "Unconfigured" ||
                    !connectionData?.merchantAccount ||
                    !connectionData?.apiKey
                      ? "Configure Credentials"
                      : "Edit Credentials"}
                  </Button>
                )}
              </Space>
            )}
          </div>

          {connectionData?.status === "Requirements" &&
            connectionData?.missingRequiredData?.length > 0 &&
            (() => {
              const requirementGroups = groupRequirements(
                connectionData.missingRequiredData,
                connectionData.missingCounts,
                connectionData.completedRequiredData
              );
              const totalMissing = connectionData.missingRequiredData.length;

              // Calculate total requirements across all categories
              const totalRequirements = Object.values(
                connectionData.missingCounts || {}
              ).reduce((sum, count) => sum + count, 0);

              const totalCompleted = totalRequirements - totalMissing;
              const overallProgress =
                totalRequirements > 0
                  ? Math.round((totalCompleted / totalRequirements) * 100)
                  : 0;

              return (
                <div
                  style={{
                    backgroundColor: "#e6f7ff",
                    borderRadius: "8px",
                    padding: "16px",
                    border: "2px solid #1890ff",
                    marginTop: "20px",
                  }}
                >
                  <Space align="center" style={{ marginBottom: 8 }}>
                    <ExclamationCircleOutlined
                      style={{ fontSize: "24px", color: "#1890ff" }}
                    />
                    <Title level={5} style={{ margin: 0, color: "#0050b3" }}>
                      Onboarding Requirements
                    </Title>
                  </Space>
                  <div style={{ marginBottom: 12 }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: 8,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: "14px",
                          color: "#262626",
                          fontWeight: 600,
                        }}
                      >
                        {totalCompleted} of {totalRequirements} complete (
                        {overallProgress}%)
                      </Text>
                    </div>
                    <Progress
                      percent={overallProgress}
                      strokeColor="#52c41a"
                      showInfo={false}
                    />
                  </div>
                  <Text
                    style={{
                      display: "block",
                      marginBottom: 16,
                      fontSize: "13px",
                    }}
                  >
                    Following merchant data is required to board to this
                    connection:
                  </Text>

                  <Collapse
                    defaultActiveKey={(() => {
                      // Auto-expand first incomplete section
                      const firstIncomplete = requirementGroups.find(
                        (group) => {
                          const completedCount = group.isMultiEntity
                            ? group.items.reduce(
                                (sum, entity) => sum + entity.completed.length,
                                0
                              )
                            : group.completed?.length || 0;
                          return completedCount < group.total;
                        }
                      );
                      return firstIncomplete ? [firstIncomplete.key] : [];
                    })()}
                    ghost
                    style={{
                      backgroundColor: "#fff",
                      borderRadius: "6px",
                      border: "1px solid #91d5ff",
                    }}
                    items={requirementGroups.map((group) => {
                      const completedCount = group.isMultiEntity
                        ? group.items.reduce(
                            (sum, entity) => sum + entity.completed.length,
                            0
                          )
                        : group.completed?.length || 0;

                      const categoryTotal = group.total || 0;
                      const categoryProgress =
                        categoryTotal > 0
                          ? Math.round((completedCount / categoryTotal) * 100)
                          : 0;

                      // Determine status indicator color
                      let statusColor = "#52c41a"; // Green for complete
                      if (categoryProgress === 0) {
                        statusColor = "#ff4d4f"; // Red for not started
                      } else if (categoryProgress < 100) {
                        statusColor = "#faad14"; // Yellow for in progress
                      }

                      return {
                        key: group.key,
                        label: (
                          <Space
                            style={{ width: "100%" }}
                            direction="vertical"
                            size={8}
                          >
                            <Space
                              style={{
                                width: "100%",
                                justifyContent: "space-between",
                                alignItems: "center",
                              }}
                            >
                              <Space align="center">
                                <div
                                  style={{
                                    width: "8px",
                                    height: "8px",
                                    borderRadius: "50%",
                                    backgroundColor: statusColor,
                                  }}
                                />
                                <Text strong style={{ fontSize: "14px" }}>
                                  {group.label}
                                </Text>
                              </Space>
                              <Text
                                style={{ fontSize: "12px", color: "#595959" }}
                              >
                                {completedCount} of {categoryTotal} complete (
                                {categoryProgress}%)
                              </Text>
                            </Space>
                            <Progress
                              percent={categoryProgress}
                              strokeColor={statusColor}
                              showInfo={false}
                              size="small"
                              strokeWidth={6}
                            />
                          </Space>
                        ),
                        children: (
                          <div>
                            {group.isMultiEntity ? (
                              // Display for owners/banking with nested accordions
                              <div style={{ marginLeft: "-12px", marginRight: "-12px" }}>
                                {group.items.map((entity, entityIndex) => {
                                  const entityKey = `${group.key}-${entityIndex}`;
                                  const isEntityExpanded = expandedEntities[entityKey];
                                  const entityTotal = entity.missing.length + entity.completed.length;

                                  return (
                                    <div
                                      key={entityIndex}
                                      style={{
                                        borderBottom: entityIndex < group.items.length - 1 ? "1px solid #f0f0f0" : "none",
                                      }}
                                    >
                                      {/* Compact Summary Row */}
                                      <div
                                        onClick={() => {
                                          setExpandedEntities((prev) => ({
                                            ...prev,
                                            [entityKey]: !prev[entityKey],
                                          }));
                                        }}
                                        style={{
                                          padding: "12px 16px",
                                          cursor: "pointer",
                                          display: "flex",
                                          justifyContent: "space-between",
                                          alignItems: "center",
                                          backgroundColor: isEntityExpanded ? "#fafafa" : "transparent",
                                          transition: "background-color 0.2s",
                                        }}
                                        onMouseEnter={(e) => {
                                          if (!isEntityExpanded) e.currentTarget.style.backgroundColor = "#fafafa";
                                        }}
                                        onMouseLeave={(e) => {
                                          if (!isEntityExpanded) e.currentTarget.style.backgroundColor = "transparent";
                                        }}
                                      >
                                        <Space align="center" size={8}>
                                          <RightOutlined
                                            style={{
                                              fontSize: "10px",
                                              color: "#8c8c8c",
                                              transition: "transform 0.2s",
                                              transform: isEntityExpanded ? "rotate(90deg)" : "rotate(0deg)",
                                            }}
                                          />
                                          <Text strong style={{ fontSize: "13px" }}>
                                            {entity.owner
                                              ? `Owner ${entity.owner}`
                                              : `Bank Account ${entity.bank}`}
                                          </Text>
                                        </Space>
                                        <Text style={{ fontSize: "11px", color: "#8c8c8c" }}>
                                          {entity.completed.length} of {entityTotal} complete
                                        </Text>
                                      </div>

                                      {/* Expanded Details */}
                                      {isEntityExpanded && (
                                        <div style={{ padding: "0 16px 12px 40px" }}>
                                          <ul
                                            style={{
                                              margin: "0",
                                              paddingLeft: "20px",
                                              listStyle: "none",
                                            }}
                                          >
                                            {entity.missing.map((field, fieldIndex) => (
                                              <li
                                                key={`missing-${fieldIndex}`}
                                                style={{
                                                  marginBottom: "6px",
                                                  fontSize: "13px",
                                                  color: "#ff4d4f",
                                                  display: "flex",
                                                  alignItems: "center",
                                                }}
                                              >
                                                <CloseCircleOutlined
                                                  style={{
                                                    marginRight: "8px",
                                                    fontSize: "14px",
                                                  }}
                                                />
                                                <span style={{ fontWeight: 500 }}>
                                                  {field}
                                                </span>
                                              </li>
                                            ))}

                                            {/* Separator between missing and completed */}
                                            {entity.missing.length > 0 && entity.completed.length > 0 && (
                                              <div
                                                style={{
                                                  margin: "12px 0",
                                                  padding: "8px 0",
                                                  borderTop: "1px solid #f0f0f0",
                                                }}
                                              >
                                                <Button
                                                  type="link"
                                                  size="small"
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    setShowCompletedByCategory((prev) => ({
                                                      ...prev,
                                                      [entityKey]: !prev[entityKey],
                                                    }));
                                                  }}
                                                  style={{
                                                    padding: 0,
                                                    height: "auto",
                                                    fontSize: "12px",
                                                    color: "#8c8c8c",
                                                  }}
                                                >
                                                  {showCompletedByCategory[entityKey]
                                                    ? `Hide completed items (${entity.completed.length})`
                                                    : `Show completed items (${entity.completed.length})`}
                                                </Button>
                                              </div>
                                            )}

                                            {(showCompletedByCategory[entityKey] || entity.missing.length === 0) &&
                                              entity.completed.map((field, fieldIndex) => (
                                                <li
                                                  key={`completed-${fieldIndex}`}
                                                  style={{
                                                    marginBottom: "4px",
                                                    fontSize: "12px",
                                                    color: "#52c41a",
                                                    display: "flex",
                                                    alignItems: "center",
                                                    opacity: 0.6,
                                                  }}
                                                >
                                                  <CheckCircleOutlined
                                                    style={{
                                                      marginRight: "8px",
                                                      fontSize: "12px",
                                                    }}
                                                  />
                                                  <span style={{ textDecoration: "line-through" }}>
                                                    {field}
                                                  </span>
                                                </li>
                                              ))}
                                          </ul>
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            ) : (
                              // Display for simple lists (business, connection)
                              <div>
                                <ul
                                  style={{
                                    margin: "0",
                                    paddingLeft: "20px",
                                    listStyle: "none",
                                  }}
                                >
                                  {group.missing?.map((item, index) => (
                                    <li
                                      key={`missing-${index}`}
                                      style={{
                                        marginBottom: "6px",
                                        fontSize: "13px",
                                        color: "#ff4d4f",
                                        display: "flex",
                                        alignItems: "center",
                                      }}
                                    >
                                      <CloseCircleOutlined
                                        style={{
                                          marginRight: "8px",
                                          fontSize: "14px",
                                        }}
                                      />
                                      <span style={{ fontWeight: 500 }}>
                                        {item}
                                      </span>
                                    </li>
                                  ))}
                                </ul>

                                {/* Separator between missing and completed */}
                                {group.missing?.length > 0 &&
                                  group.completed?.length > 0 && (
                                    <div
                                      style={{
                                        margin: "12px 20px",
                                        padding: "8px 0",
                                        borderTop: "1px solid #f0f0f0",
                                      }}
                                    >
                                      <Button
                                        type="link"
                                        size="small"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setShowCompletedByCategory(
                                            (prev) => ({
                                              ...prev,
                                              [group.key]: !prev[group.key],
                                            })
                                          );
                                        }}
                                        style={{
                                          padding: 0,
                                          height: "auto",
                                          fontSize: "12px",
                                          color: "#8c8c8c",
                                        }}
                                      >
                                        {showCompletedByCategory[group.key]
                                          ? `Hide completed items (${
                                              group.completed?.length || 0
                                            })`
                                          : `Show completed items (${
                                              group.completed?.length || 0
                                            })`}
                                      </Button>
                                    </div>
                                  )}

                                {(showCompletedByCategory[group.key] ||
                                  !group.missing?.length) && (
                                  <ul
                                    style={{
                                      margin: "0",
                                      paddingLeft: "20px",
                                      listStyle: "none",
                                    }}
                                  >
                                    {group.completed?.map((item, index) => (
                                      <li
                                        key={`completed-${index}`}
                                        style={{
                                          marginBottom: "4px",
                                          fontSize: "12px",
                                          color: "#52c41a",
                                          display: "flex",
                                          alignItems: "center",
                                          opacity: 0.6,
                                        }}
                                      >
                                        <CheckCircleOutlined
                                          style={{
                                            marginRight: "8px",
                                            fontSize: "12px",
                                          }}
                                        />
                                        <span
                                          style={{
                                            textDecoration: "line-through",
                                          }}
                                        >
                                          {item}
                                        </span>
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </div>
                            )}
                          </div>
                        ),
                      };
                    })}
                  />

                  <Button
                    type="link"
                    onClick={handleViewOnboardingData}
                    style={{
                      marginTop: "12px",
                      padding: 0,
                      height: "auto",
                      fontSize: "13px",
                      color: THEME.primaryColor,
                    }}
                  >
                    View onboarding data →
                  </Button>
                </div>
              );
            })()}
        </div>
      </Drawer>

      <Modal
        title={
          <ModalTitleWithIcon icon={<ExclamationCircleOutlined />}>
            Change Connection Status
          </ModalTitleWithIcon>
        }
        open={changeStatusModalOpen}
        onOk={handleStatusSave}
        onCancel={() => !isSaving && setChangeStatusModalOpen(false)}
        okText="Update Status"
        okButtonProps={getPurpleButtonProps()}
        confirmLoading={isSaving}
        maskClosable={!isSaving}
        closable={!isSaving}
      >
        <div style={{ marginLeft: THEME.modalContentOffset }}>
          <Space direction="vertical" size="middle" style={{ width: "100%" }}>
            <Text>
              Select a new status for this merchant connection. Note that
              changing the status can affect transaction processing and
              onboarding operations.
            </Text>
            <Form form={statusForm} layout="vertical">
              <Form.Item
                name="status"
                label="Connection Status"
                rules={[{ required: true, message: "Please select a status" }]}
              >
                <Select placeholder="Select status">
                  <Option value="Active">Active</Option>
                  <Option value="Unconfigured">Unconfigured</Option>
                  <Option value="Pending">Pending</Option>
                  <Option value="Requirements">Requirements</Option>
                </Select>
              </Form.Item>
            </Form>
          </Space>
        </div>
      </Modal>

      <Modal
        title="View Onboarding Data"
        open={viewOnboardingModalOpen}
        onCancel={() => setViewOnboardingModalOpen(false)}
        footer={[
          <Button
            key="close"
            onClick={() => setViewOnboardingModalOpen(false)}
            {...getPurpleButtonProps()}
          >
            Close
          </Button>,
        ]}
        width={600}
      >
        <Space direction="vertical" size="middle" style={{ width: "100%" }}>
          <div>
            <Text strong>Merchant Name:</Text>
            <div style={{ marginTop: "8px" }}>
              {connectionData?.merchantName || "N/A"}
            </div>
          </div>
          <Divider style={{ margin: "12px 0" }} />
          <div>
            <Text strong>Merchant ID:</Text>
            <div style={{ marginTop: "8px" }}>
              {connectionData?.merchantId || "N/A"}
            </div>
          </div>
          <Divider style={{ margin: "12px 0" }} />
          <div>
            <Text strong>Connection Type:</Text>
            <div style={{ marginTop: "8px" }}>
              {connectionData?.connectionType || "N/A"}
            </div>
          </div>
          <Divider style={{ margin: "12px 0" }} />
          <div>
            <Text strong>Onboarding Date:</Text>
            <div style={{ marginTop: "8px" }}>
              {connectionData?.onboardingDate || "N/A"}
            </div>
          </div>
          <Divider style={{ margin: "12px 0" }} />
          <div>
            <Text strong>Plan:</Text>
            <div style={{ marginTop: "8px" }}>
              {connectionData?.plan || "N/A"}
            </div>
          </div>
          <Divider style={{ margin: "12px 0" }} />
          <div>
            <Text strong>Labels:</Text>
            <div style={{ marginTop: "8px" }}>
              <Space size="small" wrap>
                {connectionData?.labels ? (
                  connectionData.labels
                    .split(",")
                    .map((label, index) => (
                      <Tag key={index}>{label.trim()}</Tag>
                    ))
                ) : (
                  <Text type="secondary">None</Text>
                )}
              </Space>
            </div>
          </div>
        </Space>
      </Modal>

      <Modal
        title={
          <ModalTitleWithIcon icon={<ExclamationCircleOutlined />}>
            Reset Connection
          </ModalTitleWithIcon>
        }
        open={resetConnectionModalOpen}
        onOk={handleResetConfirm}
        onCancel={() => !isSaving && setResetConnectionModalOpen(false)}
        okText="Reset"
        okButtonProps={getPurpleButtonProps()}
        confirmLoading={isSaving}
        maskClosable={!isSaving}
        closable={!isSaving}
      >
        <div style={{ marginLeft: THEME.modalContentOffset }}>
          <Space direction="vertical" size="middle" style={{ width: "100%" }}>
            <Text>Are you sure you want to reset this connection?</Text>
            <Text>This action will:</Text>
            <ul style={{ margin: 0, paddingLeft: "20px" }}>
              <li>
                Set the status to "Unconfigured" or "Requirements" (depending if
                the connection supports onboarding)
              </li>
              <li>Clear all credential information</li>
              <li>Remove all connection specific data</li>
              <li>Remove connectionIds for owners and bank objects</li>
            </ul>
            <Text type="warning" strong>
              This action cannot be undone.
            </Text>
          </Space>
        </div>
      </Modal>
    </>
  );
};

export default ConnectionDrawer;
