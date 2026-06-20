"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { isValidDiscordWebhookUrl } from "@/lib/discord";

export function DiscordWebhookManager() {
  const [webhookUrl, setWebhookUrl] = useState("");
  const [webhookName, setWebhookName] = useState("Market Summary");
  const [isTestingWebhook, setIsTestingWebhook] = useState(false);
  const [testMessage, setTestMessage] = useState("");

  const webhooks = useQuery(api.admin.getDiscordWebhooks);
  const saveWebhook = useMutation(api.admin.saveDiscordWebhook);
  const deleteWebhook = useMutation(api.admin.deleteDiscordWebhook);
  const updateWebhookStatus = useMutation(api.admin.updateDiscordWebhookStatus);

  const handleAddWebhook = async () => {
    if (!webhookUrl.trim()) {
      alert("Please enter a webhook URL");
      return;
    }

    if (!isValidDiscordWebhookUrl(webhookUrl)) {
      alert("Invalid Discord webhook URL format");
      return;
    }

    try {
      await saveWebhook({
        webhookUrl: webhookUrl.trim(),
        webhookName: webhookName.trim() || "Market Summary",
        enabled: true
      });
      setWebhookUrl("");
      setWebhookName("Market Summary");
      alert("Webhook saved successfully!");
    } catch (error) {
      console.error("Failed to save webhook:", error);
      alert("Failed to save webhook");
    }
  };

  const handleDeleteWebhook = async (webhookId: any) => {
    if (!confirm("Delete this webhook?")) return;

    try {
      await deleteWebhook({ webhookId });
      alert("Webhook deleted");
    } catch (error) {
      console.error("Failed to delete webhook:", error);
      alert("Failed to delete webhook");
    }
  };

  const handleToggleWebhook = async (webhookId: any, currentEnabled: boolean) => {
    try {
      await updateWebhookStatus({
        webhookId,
        enabled: !currentEnabled
      });
    } catch (error) {
      console.error("Failed to toggle webhook:", error);
      alert("Failed to update webhook");
    }
  };

  const handleTestWebhook = async () => {
    if (!webhookUrl.trim()) {
      alert("Please enter a webhook URL");
      return;
    }

    if (!isValidDiscordWebhookUrl(webhookUrl)) {
      alert("Invalid Discord webhook URL format");
      return;
    }

    setIsTestingWebhook(true);
    try {
      const response = await fetch("/api/discord/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          webhookUrl: webhookUrl.trim(),
          webhookName
        })
      });

      const data = await response.json();

      if (data.success) {
        setTestMessage("✓ Test message sent successfully!");
        setTimeout(() => setTestMessage(""), 3000);
      } else {
        setTestMessage(`✗ Failed: ${data.error || "Unknown error"}`);
      }
    } catch (error) {
      setTestMessage(`✗ Error: ${error instanceof Error ? error.message : "Unknown error"}`);
    } finally {
      setIsTestingWebhook(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Add New Webhook */}
      <Card className="bg-white border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Add Discord Webhook</h3>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-2">
              Discord Webhook URL
            </label>
            <input
              type="password"
              placeholder="https://discord.com/api/webhooks/..."
              value={webhookUrl}
              onChange={(e) => setWebhookUrl(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#C0A47B]"
            />
            <p className="text-xs text-gray-500 mt-1">
              Get this URL from Discord Server Settings → Webhooks
            </p>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 block mb-2">
              Webhook Name
            </label>
            <input
              type="text"
              placeholder="e.g., Market Summary"
              value={webhookName}
              onChange={(e) => setWebhookName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#C0A47B]"
            />
          </div>

          {testMessage && (
            <div
              className={`text-sm p-2 rounded ${
                testMessage.startsWith("✓")
                  ? "bg-green-50 text-green-700"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {testMessage}
            </div>
          )}

          <div className="flex gap-2">
            <Button
              onClick={handleTestWebhook}
              disabled={isTestingWebhook || !webhookUrl}
              className="bg-blue-600 text-white hover:bg-blue-700"
            >
              {isTestingWebhook ? "Testing..." : "Test Webhook"}
            </Button>
            <Button
              onClick={handleAddWebhook}
              disabled={!webhookUrl}
              className="bg-[#C0A47B] text-white hover:bg-[#a88d65]"
            >
              Add Webhook
            </Button>
          </div>
        </div>
      </Card>

      {/* Existing Webhooks */}
      <Card className="bg-white border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Configured Webhooks</h3>

        {!webhooks ? (
          <p className="text-gray-500 text-sm">Loading webhooks...</p>
        ) : webhooks.length === 0 ? (
          <p className="text-gray-500 text-sm">No webhooks configured yet</p>
        ) : (
          <div className="space-y-3">
            {webhooks.map((webhook) => (
              <div
                key={webhook._id}
                className="flex items-center justify-between p-3 border border-gray-200 rounded-md hover:border-gray-300 transition-colors"
              >
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{webhook.webhookName}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {webhook.webhookUrl.substring(0, 50)}...
                  </p>
                  {webhook.lastSentAt && (
                    <p className="text-xs text-gray-500 mt-1">
                      Last sent: {new Date(webhook.lastSentAt).toLocaleString()}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      handleToggleWebhook(webhook._id, webhook.enabled)
                    }
                    className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                      webhook.enabled
                        ? "bg-green-100 text-green-700 hover:bg-green-200"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {webhook.enabled ? "Enabled" : "Disabled"}
                  </button>
                  <Button
                    onClick={() => handleDeleteWebhook(webhook._id)}
                    variant="outline"
                    size="sm"
                    className="border-red-300 text-red-700 hover:bg-red-50"
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Help Section */}
      <Card className="bg-blue-50 border border-blue-200 p-6">
        <h4 className="font-semibold text-blue-900 mb-2">How to Set Up Discord Webhook</h4>
        <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
          <li>Go to your Discord server → Server Settings</li>
          <li>Click "Integrations" → "Webhooks"</li>
          <li>Click "New Webhook" → Give it a name</li>
          <li>Copy the webhook URL (keep it secret!)</li>
          <li>Paste it above and test the connection</li>
        </ol>
      </Card>
    </div>
  );
}
