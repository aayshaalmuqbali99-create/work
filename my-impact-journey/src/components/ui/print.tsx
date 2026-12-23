"use client";
import { Printer } from "lucide-react";
export const PrintButton = () => <button className="btn-main" onClick={() => window.print()}><Printer size={18} />Print or save as PDF</button>;
