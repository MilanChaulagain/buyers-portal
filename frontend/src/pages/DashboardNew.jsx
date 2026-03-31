import { useEffect, useState } from "react";
import api from "../api/api";
import Navbar from "../components/Navbar";
import "./DashboardNew.css";

export default function Dashboard() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("overview");
  const [updatingId, setUpdatingId] = useState(null);
  const [stats, setStats] = useState({
    totalProperties: 0,
    favourites: 0,
    avgPrice: 0,
    priceRange: { min: 0, max: 0 },
    locationDistribution: {},
  });
  const [user, setUser] = useState(() => {
    try {
      const userData = localStorage.getItem("user");
      return userData ? JSON.parse(userData) : { name: "User" };
    } catch (error) {
      console.error("Error parsing user data:", error);
      return { name: "User" };
    }
  });
  const fetchProperties = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await api.get("/properties");
      
      // Handle different response structures
      const data = res.data?.data || res.data || [];
      setProperties(Array.isArray(data) ? data : []);

      // Calculate statistics
      const favourited = data.filter((p) => p.isFavourited);
      const prices = data.map((p) => p.price || 0).filter(p => p > 0);
      const locations = data.reduce((acc, p) => {
        if (p.location) {
          acc[p.location] = (acc[p.location] || 0) + 1;
        }
        return acc;
      }, {});

      setStats({
        totalProperties: data.length,
        favourites: favourited.length,
        avgPrice: prices.length > 0 ? prices.reduce((a, b) => a + b, 0) / prices.length : 0,
        priceRange: {
          min: prices.length > 0 ? Math.min(...prices) : 0,
          max: prices.length > 0 ? Math.max(...prices) : 0,
        },
        locationDistribution: locations,
      });
    } catch (err) {
      setError("Failed to load properties");
      console.error("Fetch error:", err);
      setProperties([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, []);

  const toggleFavourite = async (property) => {
    setUpdatingId(property.id);
    try {
      if (property.isFavourited) {
        await api.delete(`/favourites/${property.id}`);
      } else {
        await api.post(`/favourites/${property.id}`);
      }
      await fetchProperties();
    } catch (err) {
      setError(err.response?.data?.message || "Error updating favourite");
    } finally {
      setUpdatingId(null);
    }
  };

  const favouritedProperties = properties.filter((p) => p.isFavourited);

  // Get top locations
  const topLocations = Object.entries(stats.locationDistribution)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  // Price ranges
  const priceRanges = [
    { label: "Under 50k", min: 0, max: 50000 },
    { label: "50k - 100k", min: 50000, max: 100000 },
    { label: "100k - 200k", min: 100000, max: 200000 },
    { label: "200k - 500k", min: 200000, max: 500000 },
    { label: "Over 500k", min: 500000, max: Infinity },
  ];

  const propertiesByPriceRange = priceRanges.map((range) => ({
    ...range,
    count: properties.filter((p) => p.price >= range.min && p.price < range.max)
      .length,
  }));
  const totalForRatio = stats.totalProperties || 1;

  return (
    <>
      <Navbar user={user} />
      <main className="dashboard-main">
        <div className="container">
          {/* Header */}
          <div className="dashboard-header">
            <div>
              <h1>Welcome back, {user.name}</h1>
              <p>Property workspace overview</p>
            </div>
          </div>

          {error && <div className="error-alert">{error}</div>}

          {/* Tabs */}
          <div className="tabs">
            <button
              className={`tab-button ${activeTab === "overview" ? "active" : ""}`}
              onClick={() => setActiveTab("overview")}
            >
              Overview
            </button>
            <button
              className={`tab-button ${activeTab === "all" ? "active" : ""}`}
              onClick={() => setActiveTab("all")}
            >
              Properties ({properties.length})
            </button>
            <button
              className={`tab-button ${activeTab === "favorites" ? "active" : ""}`}
              onClick={() => setActiveTab("favorites")}
            >
              Favorites ({favouritedProperties.length})
            </button>
            <button
              className={`tab-button ${activeTab === "analytics" ? "active" : ""}`}
              onClick={() => setActiveTab("analytics")}
            >
              Analytics
            </button>
          </div>

          {loading ? (
            <div className="loading">
              <div className="spinner"></div>
              <p>Loading dashboard...</p>
            </div>
          ) : (
            <>
              {/* Overview Tab */}
              {activeTab === "overview" && (
                <div className="overview-section">
                  {/* Stats Cards */}
                  <div className="stats-grid">
                    <div className="stat-card">
                      <div className="stat-icon">TP</div>
                      <div className="stat-content">
                        <h3>{stats.totalProperties}</h3>
                        <p>Total Properties</p>
                      </div>
                    </div>

                    <div className="stat-card">
                      <div className="stat-icon">FV</div>
                      <div className="stat-content">
                        <h3>{stats.favourites}</h3>
                        <p>Favorites</p>
                      </div>
                    </div>

                    <div className="stat-card">
                      <div className="stat-icon">AP</div>
                      <div className="stat-content">
                        <h3>NR {Math.round(stats.avgPrice).toLocaleString()}</h3>
                        <p>Average Price</p>
                      </div>
                    </div>

                    <div className="stat-card">
                      <div className="stat-icon">LC</div>
                      <div className="stat-content">
                        <h3>{Object.keys(stats.locationDistribution).length}</h3>
                        <p>Locations</p>
                      </div>
                    </div>
                  </div>

                  {/* Recent Properties */}
                  <div className="section-card">
                    <h2>Featured Properties</h2>
                    <div className="properties-grid">
                      {properties.slice(0, 3).map((property) => (
                        <PropertyCard
                          key={property.id}
                          property={property}
                          updatingId={updatingId}
                          toggleFavourite={toggleFavourite}
                        />
                      ))}
                    </div>
                    {properties.length > 3 && (
                      <button
                        className="btn-secondary"
                        onClick={() => setActiveTab("all")}
                      >
                        View All Properties
                      </button>
                    )}
                  </div>

                  {/* Quick Stats */}
                  <div className="quick-stats">
                    <div className="section-card">
                      <h3>Top Locations</h3>
                      <div className="locations-list">
                        {topLocations.map(([location, count]) => (
                          <div key={location} className="location-item">
                            <span className="location-name">{location}</span>
                            <div className="location-bar">
                              <div
                                className="location-bar-fill"
                                style={{
                                  width: `${(count / stats.totalProperties) * 100}%`,
                                }}
                              ></div>
                            </div>
                            <span className="location-count">{count}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="section-card">
                      <h3>Price Range</h3>
                      <div className="price-info">
                        <div className="price-range-item">
                          <span className="label">Minimum</span>
                          <span className="value">
                            NR {stats.priceRange.min.toLocaleString()}
                          </span>
                        </div>
                        <div className="price-range-item">
                          <span className="label">Average</span>
                          <span className="value">
                            NR {Math.round(stats.avgPrice).toLocaleString()}
                          </span>
                        </div>
                        <div className="price-range-item">
                          <span className="label">Maximum</span>
                          <span className="value">
                            NR {stats.priceRange.max.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Analytics Tab */}
              {activeTab === "analytics" && (
                <div className="analytics-section">
                  <div className="section-card">
                    <h2>Market Analysis</h2>
                    <div className="chart-container">
                      <h3>Properties by Price Range</h3>
                      <div className="bar-chart">
                        {propertiesByPriceRange.map((range, index) => (
                          <div key={index} className="bar-chart-item">
                            <div className="bar-wrapper">
                              <div
                                className="bar"
                                style={{
                                  height: `${(range.count / totalForRatio) * 200}px`,
                                }}
                              >
                                <span className="bar-label">{range.count}</span>
                              </div>
                            </div>
                            <div className="bar-title">{range.label}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="section-card">
                    <h2>Location Distribution</h2>
                    <div className="location-chart">
                      {topLocations.map(([location, count], index) => (
                        <div key={location} className="location-chart-item">
                          <div className="location-rank">#{index + 1}</div>
                          <div className="location-details">
                            <div className="location-header">
                              <span className="location-name">{location}</span>
                              <span className="location-percentage">
                                {((count / totalForRatio) * 100).toFixed(1)}%
                              </span>
                            </div>
                            <div className="progress-bar">
                              <div
                                className="progress-fill"
                                style={{
                                  width: `${(count / totalForRatio) * 100}%`,
                                }}
                              ></div>
                            </div>
                            <span className="location-count">
                              {count} {count === 1 ? "property" : "properties"}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="section-card">
                    <h2>Insights</h2>
                    <div className="insights-grid">
                      <div className="insight-card">
                        <div className="insight-icon">01</div>
                        <h3>Most Popular</h3>
                        <p>{topLocations[0]?.[0] || "N/A"}</p>
                        <span className="insight-detail">
                          {topLocations[0]?.[1] || 0} properties
                        </span>
                      </div>

                      <div className="insight-card">
                        <div className="insight-icon">02</div>
                        <h3>Premium Range</h3>
                        <p>NR {stats.priceRange.max.toLocaleString()}</p>
                        <span className="insight-detail">Highest price</span>
                      </div>

                      <div className="insight-card">
                        <div className="insight-icon">03</div>
                        <h3>Your Favorites</h3>
                        <p>{stats.favourites}</p>
                        <span className="insight-detail">
                          {((stats.favourites / totalForRatio) * 100).toFixed(1)}% of total
                        </span>
                      </div>

                      <div className="insight-card">
                        <div className="insight-icon">04</div>
                        <h3>Avg. Investment</h3>
                        <p>NR {Math.round(stats.avgPrice).toLocaleString()}</p>
                        <span className="insight-detail">Market average</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* All Properties Tab */}
              {activeTab === "all" && (
                <PropertiesGrid
                  properties={properties}
                  updatingId={updatingId}
                  toggleFavourite={toggleFavourite}
                  emptyMessage="No properties available at the moment."
                />
              )}

              {/* Favorites Tab */}
              {activeTab === "favorites" && (
                <PropertiesGrid
                  properties={favouritedProperties}
                  updatingId={updatingId}
                  toggleFavourite={toggleFavourite}
                  emptyMessage="You haven't favorited any properties yet."
                  emptyAction={() => setActiveTab("all")}
                />
              )}
            </>
          )}
        </div>
      </main>
    </>
  );
}

// Property Card Component
function PropertyCard({ property, updatingId, toggleFavourite }) {
  return (
    <div className="property-card">
      <div className="property-image">
        {property.image_url || property.imageUrl ? (
          <img src={property.image_url || property.imageUrl} alt={property.title} />
        ) : (
          <div className="image-placeholder">No Image</div>
        )}
        <button
          className={`btn-favourite ${property.isFavourited ? "favorited" : ""}`}
          onClick={(e) => {
            e.stopPropagation();
            toggleFavourite(property);
          }}
          disabled={updatingId === property.id}
        >
          {updatingId === property.id ? "..." : property.isFavourited ? "Saved" : "Save"}
        </button>
      </div>

      <div className="property-content">
        <h3 className="property-title">{property.title}</h3>
        <div className="property-meta">
          <span className="location">Location: {property.location}</span>
        </div>
        <div className="property-price">
          <span className="price-value">NR {property.price?.toLocaleString()}</span>
        </div>
        <button className="btn-view">View Details</button>
      </div>
    </div>
  );
}

// Properties Grid Component
function PropertiesGrid({
  properties,
  updatingId,
  toggleFavourite,
  emptyMessage,
  emptyAction,
}) {
  if (properties.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">No Data</div>
        <h3>No properties found</h3>
        <p>{emptyMessage}</p>
        {emptyAction && (
          <button className="btn-primary" onClick={emptyAction}>
            Browse Properties
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="properties-section">
      <div className="properties-grid">
        {properties.map((property) => (
          <PropertyCard
            key={property.id}
            property={property}
            updatingId={updatingId}
            toggleFavourite={toggleFavourite}
          />
        ))}
      </div>
    </div>
  );
}
