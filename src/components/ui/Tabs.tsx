import { cn } from "../../lib/cn";

interface Tab {
  id: string;
  label: string;
}

interface TabsProps {
  tabs: Tab[];
  active: string;
  onChange: (id: string) => void;
  className?: string;
}

export function Tabs({ tabs, active, onChange, className }: TabsProps) {
  return (
    <div className={cn("flex border-b border-border", className)}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={cn(
            "flex-1 px-4 py-2.5 text-sm font-display transition-colors cursor-pointer",
            active === tab.id
              ? "text-primary border-b-2 border-primary font-semibold"
              : "text-muted hover:text-primary/70 font-medium"
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
