"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import ComponentCard from "@/components/common/component-card";
import { Button } from "@/components/ui/button";
import EditForm from "@/components/main/security/vulnerabilities/edit-form";
import { initialVulnerabilities } from "@/components/main/security/data";

export default function SecurityEditExample() {
  const t = useTranslations("businessExamples");
  const ui = useTranslations("template");
  const [simulateFailure, setSimulateFailure] = useState(false);
  const security = useTranslations("security");
  const [item, setItem] = useState(initialVulnerabilities[0]);
  const [revision, setRevision] = useState(0);
  const [notice, setNotice] = useState("");
  return (
    <ComponentCard title={t("editForm")}>
      <div className="em-control-row">
        <Button
          variant="outline"
          size="sm"
          aria-pressed={simulateFailure}
          onClick={() => setSimulateFailure((value) => !value)}
        >
          {ui("simulateFailure")}
        </Button>
      </div>
      <EditForm
        key={revision}
        item={item}
        onSave={async (updated) => {
          await new Promise((resolve) => setTimeout(resolve, 500));
          if (simulateFailure) throw new Error("Example save failure");
          setItem(updated);
          setRevision((value) => value + 1);
          setNotice(security("savedNotice", { id: updated.id }));
        }}
        onCancel={() => {
          setRevision((value) => value + 1);
          setNotice(t("cancelled"));
        }}
      />
      <p className="em-description" role="status">
        {notice}
      </p>
    </ComponentCard>
  );
}
