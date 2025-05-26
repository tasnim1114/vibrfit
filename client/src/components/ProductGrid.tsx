import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Grid, List, ChevronLeft, ChevronRight } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { productsApi } from "@/lib/api";
import { categories } from "@shared/schema";
import type { Product } from "@shared/schema";

interface ProductGridProps {
  selectedModes: string[];
  selectedCategory: string;
  searchQuery: string;
  sortBy: "price_asc" | "price_desc" | "newest" | "featured";
  onCategoryChange: (category: string) => void;
  onSortChange: (sortBy: "price_asc" | "price_desc" | "newest" | "featured") => void;
}

export default function ProductGrid({
  selectedModes,
  selectedCategory,
  searchQuery,
  sortBy,
  onCategoryChange,
  onSortChange,
}: ProductGridProps) {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [priceRange, setPriceRange] = useState<{ min?: number; max?: number }>({});
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  
  const itemsPerPage = 12;

  // Fetch products with filters
  const { data: allProducts, isLoading, error } = useQuery({
    queryKey: ["/api/products", {
      category: selectedCategory || undefined,
      fashionModes: selectedModes.length > 0 ? selectedModes : undefined,
      search: searchQuery || undefined,
      sortBy,
    }],
    queryFn: () => productsApi.getAll({
      category: selectedCategory || undefined,
      fashionModes: selectedModes.length > 0 ? selectedModes : undefined,
      search: searchQuery || undefined,
      sortBy,
    }),
  });

  // Filter products by price range and sizes on client side
  const filteredProducts = allProducts?.filter((product) => {
    // Price range filter
    const price = parseFloat(product.price);
    if (priceRange.min && price < priceRange.min) return false;
    if (priceRange.max && price > priceRange.max) return false;

    // Size filter
    if (selectedSizes.length > 0 && product.sizes) {
      const hasMatchingSize = selectedSizes.some(size => product.sizes?.includes(size));
      if (!hasMatchingSize) return false;
    }

    return true;
  }) || [];

  // Pagination
  const totalProducts = filteredProducts.length;
  const totalPages = Math.ceil(totalProducts / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedProducts = filteredProducts.slice(startIndex, startIndex + itemsPerPage);

  // Reset pagination when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedModes, selectedCategory, searchQuery, sortBy, priceRange, selectedSizes]);

  const handlePriceRangeChange = (range: string) => {
    switch (range) {
      case "0-1000":
        setPriceRange({ min: 0, max: 1000 });
        break;
      case "1000-5000":
        setPriceRange({ min: 1000, max: 5000 });
        break;
      case "5000+":
        setPriceRange({ min: 5000 });
        break;
      default:
        setPriceRange({});
    }
  };

  const handleSizeToggle = (size: string) => {
    setSelectedSizes(prev =>
      prev.includes(size)
        ? prev.filter(s => s !== size)
        : [...prev, size]
    );
  };

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-600">Failed to load products. Please try again.</p>
      </div>
    );
  }

  return (
    <div className="flex gap-8">
      {/* Sidebar Filters */}
      <aside className="w-64 flex-shrink-0">
        <div className="bg-white border border-gray-200 rounded-lg p-6 sticky top-24">
          <h4 className="font-semibold mb-4">Categories</h4>
          <div className="space-y-3">
            <Label className="flex items-center cursor-pointer">
              <Checkbox
                checked={selectedCategory === ""}
                onCheckedChange={() => onCategoryChange("")}
              />
              <span className="ml-2">All Categories</span>
            </Label>
            {categories.map((category) => (
              <Label key={category} className="flex items-center cursor-pointer">
                <Checkbox
                  checked={selectedCategory === category}
                  onCheckedChange={() => onCategoryChange(category)}
                />
                <span className="ml-2 capitalize">{category}</span>
              </Label>
            ))}
          </div>

          <div className="mt-8">
            <h4 className="font-semibold mb-4">Price Range</h4>
            <div className="space-y-3">
              <Label className="flex items-center cursor-pointer">
                <input
                  type="radio"
                  name="price"
                  className="text-accent focus:ring-accent"
                  onChange={() => handlePriceRangeChange("")}
                  checked={!priceRange.min && !priceRange.max}
                />
                <span className="ml-2">All Prices</span>
              </Label>
              <Label className="flex items-center cursor-pointer">
                <input
                  type="radio"
                  name="price"
                  className="text-accent focus:ring-accent"
                  onChange={() => handlePriceRangeChange("0-1000")}
                  checked={priceRange.min === 0 && priceRange.max === 1000}
                />
                <span className="ml-2">৳0 - ৳1,000</span>
              </Label>
              <Label className="flex items-center cursor-pointer">
                <input
                  type="radio"
                  name="price"
                  className="text-accent focus:ring-accent"
                  onChange={() => handlePriceRangeChange("1000-5000")}
                  checked={priceRange.min === 1000 && priceRange.max === 5000}
                />
                <span className="ml-2">৳1,000 - ৳5,000</span>
              </Label>
              <Label className="flex items-center cursor-pointer">
                <input
                  type="radio"
                  name="price"
                  className="text-accent focus:ring-accent"
                  onChange={() => handlePriceRangeChange("5000+")}
                  checked={priceRange.min === 5000 && !priceRange.max}
                />
                <span className="ml-2">৳5,000+</span>
              </Label>
            </div>
          </div>

          <div className="mt-8">
            <h4 className="font-semibold mb-4">Size</h4>
            <div className="flex flex-wrap gap-2">
              {["XS", "S", "M", "L", "XL", "XXL"].map((size) => (
                <Button
                  key={size}
                  variant="outline"
                  size="sm"
                  onClick={() => handleSizeToggle(size)}
                  className={`px-3 py-1 text-sm ${
                    selectedSizes.includes(size)
                      ? "border-accent text-accent bg-accent/10"
                      : "border-gray-300 hover:border-accent"
                  }`}
                >
                  {size}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </aside>

      {/* Product Grid */}
      <div className="flex-1">
        <div className="flex items-center justify-between mb-6">
          <p className="text-gray-600">
            {isLoading ? (
              "Loading products..."
            ) : (
              `Showing ${startIndex + 1}-${Math.min(startIndex + itemsPerPage, totalProducts)} of ${totalProducts} products`
            )}
          </p>
          <div className="flex items-center gap-4">
            <Select value={sortBy} onValueChange={onSortChange}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="featured">Sort by: Featured</SelectItem>
                <SelectItem value="price_asc">Price: Low to High</SelectItem>
                <SelectItem value="price_desc">Price: High to Low</SelectItem>
                <SelectItem value="newest">Newest First</SelectItem>
              </SelectContent>
            </Select>
            
            <div className="flex border border-gray-300 rounded-lg">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setViewMode("grid")}
                className={`p-2 ${viewMode === "grid" ? "bg-gray-100" : ""}`}
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setViewMode("list")}
                className={`p-2 border-l border-gray-300 ${viewMode === "list" ? "bg-gray-100" : ""}`}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="animate-pulse">
                <div className="bg-gray-300 h-64 rounded-lg mb-4"></div>
                <div className="space-y-2">
                  <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-300 rounded w-1/2"></div>
                  <div className="h-4 bg-gray-300 rounded w-1/4"></div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-gray-400 mb-4">
              <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
            <p className="text-gray-600">Try adjusting your filters or search terms</p>
          </div>
        ) : (
          <>
            <div className={`grid gap-6 ${
              viewMode === "grid" 
                ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                : "grid-cols-1"
            }`}>
              {paginatedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center mt-12 space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }
                  
                  return (
                    <Button
                      key={pageNum}
                      variant={currentPage === pageNum ? "default" : "outline"}
                      size="sm"
                      onClick={() => setCurrentPage(pageNum)}
                      className="w-10"
                    >
                      {pageNum}
                    </Button>
                  );
                })}
                
                {totalPages > 5 && currentPage < totalPages - 2 && (
                  <>
                    <span className="px-2">...</span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(totalPages)}
                      className="w-10"
                    >
                      {totalPages}
                    </Button>
                  </>
                )}
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
