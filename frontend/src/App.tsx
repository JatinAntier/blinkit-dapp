import { BrowserRouter, Routes, Route } from "react-router-dom";
import { WagmiProvider } from "wagmi";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { config } from "./web3/config";
import { Header } from "./components/Header";
import { HomePage } from "./pages/HomePage";
import { ProductsPage } from "./pages/ProductsPage";
import { VendorsPage } from "./pages/VendorsPage";
import { CartPage } from "./pages/CartPage";
import { OrderHistoryPage } from "./pages/OrderHistoryPage";
import { VendorDashboardPage } from "./pages/VendorDashboardPage";
import "./styles/main.css";

const queryClient = new QueryClient();

function App() {
    return (
        <WagmiProvider config={config}>
            <QueryClientProvider client={queryClient}>
                <BrowserRouter>
                    <div className="app">
                        <Header />
                        <main className="main-content">
                            <Routes>
                                <Route path="/" element={<HomePage />} />
                                <Route path="/products" element={<ProductsPage />} />
                                <Route path="/vendors" element={<VendorsPage />} />
                                <Route path="/cart" element={<CartPage />} />
                                <Route path="/orders" element={<OrderHistoryPage />} />
                                <Route path="/vendor-dashboard" element={<VendorDashboardPage />} />
                                {/* Fallback route */}
                                <Route path="*" element={<HomePage />} />
                            </Routes>
                        </main>
                    </div>
                </BrowserRouter>
            </QueryClientProvider>
        </WagmiProvider>
    );
}

export default App;
