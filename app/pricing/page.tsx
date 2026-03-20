import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { MarketingNav } from "@/components/marketing-nav"
import { MarketingFooter } from "@/components/marketing-footer"
import { Check } from "lucide-react"

export default function PricingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <MarketingNav />

      <section className="py-20 sm:py-32">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h1 className="text-balance font-display text-4xl font-bold tracking-tight sm:text-5xl mb-4">
              Choose your plan
            </h1>
            <p className="text-pretty text-lg text-muted-foreground max-w-2xl mx-auto">
              Transparent pricing that scales with your brokerage. All plans include core features.
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-3 max-w-6xl mx-auto mb-16">
            {/* Starter Plan */}
            <Card className="p-8 flex flex-col">
              <div className="mb-6">
                <h3 className="font-display font-semibold text-2xl mb-2">Starter</h3>
                <p className="text-sm text-muted-foreground mb-4">Perfect for small teams getting started</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-display font-bold">$147</span>
                  <span className="text-muted-foreground">/month</span>
                </div>
              </div>
              <ul className="space-y-3 mb-8 flex-1">
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-sm">Up to 50 transactions per month</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-sm">Unlimited e-signatures</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-sm">Commission tracking & calculations</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-sm">Basic compliance tools</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-sm">Standard reporting</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-sm">Email support</span>
                </li>
              </ul>
              <Button variant="outline" className="w-full bg-transparent" asChild>
                <Link href="/signup">Get Started</Link>
              </Button>
            </Card>

            {/* Growth Plan */}
            <Card className="p-8 flex flex-col border-primary relative shadow-lg">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="inline-flex items-center rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">
                  Most Popular
                </span>
              </div>
              <div className="mb-6">
                <h3 className="font-display font-semibold text-2xl mb-2">Growth</h3>
                <p className="text-sm text-muted-foreground mb-4">For growing brokerages with higher volume</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-display font-bold">$297</span>
                  <span className="text-muted-foreground">/month</span>
                </div>
              </div>
              <ul className="space-y-3 mb-8 flex-1">
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-sm">Up to 200 transactions per month</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-sm">Unlimited e-signatures</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-sm">Advanced commission structures</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-sm">Advanced compliance automation</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-sm">Custom reporting & analytics</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-sm">Priority support</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-sm">API access</span>
                </li>
              </ul>
              <Button className="w-full" asChild>
                <Link href="/signup">Get Started</Link>
              </Button>
            </Card>

            {/* Enterprise Plan */}
            <Card className="p-8 flex flex-col">
              <div className="mb-6">
                <h3 className="font-display font-semibold text-2xl mb-2">Enterprise</h3>
                <p className="text-sm text-muted-foreground mb-4">For large brokerages with custom needs</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-display font-bold">Custom</span>
                </div>
              </div>
              <ul className="space-y-3 mb-8 flex-1">
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-sm">Unlimited transactions</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-sm">Unlimited e-signatures</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-sm">Custom commission workflows</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-sm">White-label compliance tools</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-sm">Advanced analytics & BI</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-sm">Dedicated account manager</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-sm">Custom integrations</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-sm">SLA & 24/7 support</span>
                </li>
              </ul>
              <Button variant="outline" className="w-full bg-transparent" asChild>
                <Link href="/signup">Contact Sales</Link>
              </Button>
            </Card>
          </div>

          {/* Feature Comparison */}
          <div className="max-w-4xl mx-auto">
            <h2 className="text-balance font-display text-2xl font-bold mb-8 text-center">Compare all features</h2>
            <Card className="p-6">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 pr-4 font-display font-semibold">Feature</th>
                      <th className="text-center py-3 px-4 font-display font-semibold">Starter</th>
                      <th className="text-center py-3 px-4 font-display font-semibold">Growth</th>
                      <th className="text-center py-3 px-4 font-display font-semibold">Enterprise</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    <tr>
                      <td className="py-3 pr-4 text-sm">Monthly Transactions</td>
                      <td className="text-center py-3 px-4 text-sm">50</td>
                      <td className="text-center py-3 px-4 text-sm">200</td>
                      <td className="text-center py-3 px-4 text-sm">Unlimited</td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 text-sm">E-Signatures</td>
                      <td className="text-center py-3 px-4">
                        <Check className="h-5 w-5 text-primary mx-auto" />
                      </td>
                      <td className="text-center py-3 px-4">
                        <Check className="h-5 w-5 text-primary mx-auto" />
                      </td>
                      <td className="text-center py-3 px-4">
                        <Check className="h-5 w-5 text-primary mx-auto" />
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 text-sm">Commission Tracking</td>
                      <td className="text-center py-3 px-4">
                        <Check className="h-5 w-5 text-primary mx-auto" />
                      </td>
                      <td className="text-center py-3 px-4">
                        <Check className="h-5 w-5 text-primary mx-auto" />
                      </td>
                      <td className="text-center py-3 px-4">
                        <Check className="h-5 w-5 text-primary mx-auto" />
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 text-sm">Compliance Tools</td>
                      <td className="text-center py-3 px-4 text-sm text-muted-foreground">Basic</td>
                      <td className="text-center py-3 px-4 text-sm text-muted-foreground">Advanced</td>
                      <td className="text-center py-3 px-4 text-sm text-muted-foreground">White-label</td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 text-sm">Reporting</td>
                      <td className="text-center py-3 px-4 text-sm text-muted-foreground">Standard</td>
                      <td className="text-center py-3 px-4 text-sm text-muted-foreground">Custom</td>
                      <td className="text-center py-3 px-4 text-sm text-muted-foreground">Advanced BI</td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 text-sm">API Access</td>
                      <td className="text-center py-3 px-4 text-sm text-muted-foreground">—</td>
                      <td className="text-center py-3 px-4">
                        <Check className="h-5 w-5 text-primary mx-auto" />
                      </td>
                      <td className="text-center py-3 px-4">
                        <Check className="h-5 w-5 text-primary mx-auto" />
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 text-sm">Support</td>
                      <td className="text-center py-3 px-4 text-sm text-muted-foreground">Email</td>
                      <td className="text-center py-3 px-4 text-sm text-muted-foreground">Priority</td>
                      <td className="text-center py-3 px-4 text-sm text-muted-foreground">24/7 + SLA</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </div>
      </section>

      <MarketingFooter />
    </div>
  )
}
