"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { getImplementedTemplates, getTemplateColors } from "../constants/templates";

interface TemplateSwitcherProps {
  menuId: string;
  currentTemplate: string;
}

export default function TemplateSwitcher({
  menuId,
  currentTemplate,
}: TemplateSwitcherProps) {
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState("");

  // Build template list from the central registry — only implemented ones
  const templates = getImplementedTemplates().map((config) => ({
    id: config.id,
    label: config.label,
    color: getTemplateColors(config.id),
    isImplemented: true, // all are implemented here
  }));

  const applyTemplate = async (templateId: string) => {
    if (templateId === currentTemplate) return;

    setLoading(templateId);
    setError("");

    const { error } = await supabase
      .from("menus")
      .update({ template_style: templateId })
      .eq("id", menuId);

    if (error) {
      setError("Failed to apply template. Please try again.");
      setLoading(null);
      return;
    }

    window.location.reload();
  };

  return (
    <div
      className="rounded-2xl p-5 md:p-6 space-y-4"
      style={{
        background:
          "linear-gradient(145deg, rgba(21,15,11,.94), rgba(9,7,6,.91))",
        border: "1px solid rgba(229,190,99,.16)",
        boxShadow: "0 20px 60px rgba(0,0,0,.32)",
        backdropFilter: "blur(20px)",
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div
            className="flex items-center gap-2"
            style={{
              color: "#E5BE63",
              fontFamily: "'Inter', ui-sans-serif, system-ui, sans-serif",
              fontSize: 9,
              fontWeight: 600,
              letterSpacing: ".28em",
              textTransform: "uppercase",
            }}
          >
            <span>✦</span>
            Template Library
          </div>
          <h3
            className="mt-1"
            style={{
              color: "#F7F0DF",
              fontFamily: "'Cinzel', Georgia, serif",
              fontSize: 20,
            }}
          >
            Choose a Design
          </h3>
        </div>

        <span
          className="text-[10px]"
          style={{
            color: "#B5A78C",
            fontFamily: "'Inter', ui-sans-serif, system-ui, sans-serif",
            letterSpacing: ".08em",
          }}
        >
          {templates.length} ready
        </span>
      </div>

      {/* Template Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
        {templates.map((template) => {
          const isActive = currentTemplate === template.id;
          const isLoading = loading === template.id;

          return (
            <button
              key={template.id}
              onClick={() => applyTemplate(template.id)}
              disabled={isLoading}
              className="relative group rounded-xl px-4 py-3 text-sm font-medium transition-all duration-300 text-left disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                background: isActive
                  ? "linear-gradient(135deg, rgba(229,190,99,.12), rgba(229,190,99,.04))"
                  : "rgba(255,255,255,.025)",
                border: `1px solid ${
                  isActive ? "rgba(229,190,99,.40)" : "rgba(229,190,99,.10)"
                }`,
                boxShadow: isActive ? "0 0 30px rgba(229,190,99,.04)" : "none",
              }}
            >
              {/* Accent color indicator */}
              <div
                className="w-6 h-0.5 rounded-full mb-2 transition-all duration-300 group-hover:w-8"
                style={{
                  background: isActive
                    ? `linear-gradient(90deg, ${template.color}, ${template.color}88)`
                    : `linear-gradient(90deg, ${template.color}44, ${template.color}11)`,
                }}
              />

              {/* Label */}
              <div
                className="text-sm font-medium"
                style={{
                  color: isActive ? "#F7F0DF" : "#B5A78C",
                  fontFamily: "'Inter', ui-sans-serif, system-ui, sans-serif",
                  letterSpacing: ".02em",
                  transition: "color 0.3s",
                }}
              >
                {template.label}
              </div>

              {/* Status badge */}
              <div className="flex items-center gap-2 mt-1">
                {isActive && (
                  <span
                    className="text-[8px] font-semibold uppercase tracking-[.12em]"
                    style={{ color: "#E5BE63" }}
                  >
                    Active
                  </span>
                )}
                {isLoading && (
                  <span
                    className="text-[8px] font-medium uppercase tracking-[.08em]"
                    style={{ color: "#E5BE63" }}
                  >
                    Applying...
                  </span>
                )}
              </div>

              {/* Hover glow */}
              {!isActive && !isLoading && (
                <div
                  className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                  style={{
                    background:
                      "radial-gradient(circle at center, rgba(229,190,99,.04), transparent 70%)",
                  }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Error message */}
      {error && (
        <p
          className="text-sm mt-2"
          style={{
            color: "#E55A5A",
            fontFamily: "'Inter', ui-sans-serif, system-ui, sans-serif",
          }}
        >
          {error}
        </p>
      )}

      {/* Footer note */}
      <div
        className="pt-3 border-t"
        style={{
          borderColor: "rgba(229,190,99,.08)",
        }}
      >
        <p
          className="text-[10px]"
          style={{
            color: "#766C5C",
            fontFamily: "'Inter', ui-sans-serif, system-ui, sans-serif",
            letterSpacing: ".04em",
          }}
        >
          <span className="inline-block w-1.5 h-1.5 rounded-full mr-1.5 bg-[#E5BE63] opacity-30" />
          Changes are applied instantly. Active template highlighted in gold.
        </p>
      </div>
    </div>
  );
}