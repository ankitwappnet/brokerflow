import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { MarketingNav } from "@/components/marketing-nav"
import { MarketingFooter } from "@/components/marketing-footer"
import { ArrowRight, FileText, Shield, DollarSign, BarChart3, Zap, Users } from "lucide-react"

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <MarketingNav />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-background to-muted/20 py-20 sm:py-32">
        <div className="absolute inset-0 -z-10">
          <svg className="absolute right-0 top-0 h-full w-1/2 text-primary/5" viewBox="0 0 400 400">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="400" height="400" fill="url(#grid)" />
          </svg>
        </div>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
              <Zap className="h-4 w-4" />
              <span>Modern transaction management</span>
            </div>
            <h1 className="text-balance font-display text-4xl font-bold tracking-tight sm:text-6xl mb-6">
              The all-in-one transaction system for real estate brokerages
            </h1>
            <p className="text-pretty text-lg text-muted-foreground mb-8 max-w-2xl mx-auto leading-relaxed">
              Transaction management, e-signature, compliance, commissions, and reporting — all in one modern workflow.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild className="text-base">
                <Link href="/signup">
                  Book a Demo <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="text-base bg-transparent">
                <Link href="/pricing">Try Free</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof */}
      <section className="py-12 border-b border-border bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-sm text-muted-foreground mb-8">Trusted by teams and brokerages nationwide</p>
          <div className="flex flex-wrap justify-center items-center gap-8 sm:gap-12 opacity-50">
            <div className="font-display font-semibold text-xl">Brokerage One</div>
            <div className="font-display font-semibold text-xl">Realty Group</div>
            <div className="font-display font-semibold text-xl">Prime Homes</div>
            <div className="font-display font-semibold text-xl">Elite Partners</div>
            <div className="font-display font-semibold text-xl">Metro Realty</div>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section id="features" className="py-20 sm:py-32">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-balance font-display text-3xl font-bold tracking-tight sm:text-4xl mb-4">
              Everything you need to manage transactions
            </h2>
            <p className="text-pretty text-lg text-muted-foreground max-w-2xl mx-auto">
              Purpose-built for real estate brokerages with all the tools to streamline your workflow.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <Card className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 mb-4">
                <FileText className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-display font-semibold text-xl mb-2">End-to-end transaction management</h3>
              <p className="text-muted-foreground leading-relaxed">
                Track every deal from listing to closing with complete visibility and control.
              </p>
            </Card>
            <Card className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 mb-4">
                <svg className="h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                  />
                </svg>
              </div>
              <h3 className="font-display font-semibold text-xl mb-2">Built-in e-signature</h3>
              <p className="text-muted-foreground leading-relaxed">
                Get documents signed fast with integrated e-signature workflows.
              </p>
            </Card>
            <Card className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 mb-4">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-display font-semibold text-xl mb-2">Automated compliance tracking</h3>
              <p className="text-muted-foreground leading-relaxed">
                Stay compliant with automated checklists and document verification.
              </p>
            </Card>
            <Card className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 mb-4">
                <DollarSign className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-display font-semibold text-xl mb-2">Accurate commission calculations</h3>
              <p className="text-muted-foreground leading-relaxed">
                Calculate splits automatically with configurable commission structures.
              </p>
            </Card>
            <Card className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 mb-4">
                <BarChart3 className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-display font-semibold text-xl mb-2">Real-time brokerage reporting</h3>
              <p className="text-muted-foreground leading-relaxed">
                Get insights into your business with comprehensive analytics and reports.
              </p>
            </Card>
            <Card className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 mb-4">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-display font-semibold text-xl mb-2">Scales with your team</h3>
              <p className="text-muted-foreground leading-relaxed">
                From boutique teams to multi-office firms, BrokerFlow grows with you.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Workflow Demo */}
      <section className="py-20 sm:py-32 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-balance font-display text-3xl font-bold tracking-tight sm:text-4xl mb-4">
              Streamlined workflow from start to finish
            </h2>
            <p className="text-pretty text-lg text-muted-foreground max-w-2xl mx-auto">
              Every transaction follows a proven workflow designed for efficiency and compliance.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 max-w-6xl mx-auto">
            <div className="relative">
              <Card className="p-6 h-full">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground font-display font-bold mb-4">
                  1
                </div>
                <h3 className="font-display font-semibold text-lg mb-2">Create Contract</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Generate transaction documents and assign stakeholders
                </p>
              </Card>
              <ArrowRight className="hidden lg:block absolute -right-3 top-1/2 -translate-y-1/2 h-6 w-6 text-primary" />
            </div>
            <div className="relative">
              <Card className="p-6 h-full">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground font-display font-bold mb-4">
                  2
                </div>
                <h3 className="font-display font-semibold text-lg mb-2">Collect Signatures</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Send for e-signature and track completion in real-time
                </p>
              </Card>
              <ArrowRight className="hidden lg:block absolute -right-3 top-1/2 -translate-y-1/2 h-6 w-6 text-primary" />
            </div>
            <div className="relative">
              <Card className="p-6 h-full">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground font-display font-bold mb-4">
                  3
                </div>
                <h3 className="font-display font-semibold text-lg mb-2">Approve Compliance</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Verify all requirements met with automated checklists
                </p>
              </Card>
              <ArrowRight className="hidden lg:block absolute -right-3 top-1/2 -translate-y-1/2 h-6 w-6 text-primary" />
            </div>
            <div>
              <Card className="p-6 h-full">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground font-display font-bold mb-4">
                  4
                </div>
                <h3 className="font-display font-semibold text-lg mb-2">Disburse Commissions</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Calculate and process payments automatically
                </p>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Preview */}
      <section className="py-20 sm:py-32">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-balance font-display text-3xl font-bold tracking-tight sm:text-4xl mb-4">
              Simple, transparent pricing
            </h2>
            <p className="text-pretty text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
              Choose the plan that fits your brokerage. No hidden fees, cancel anytime.
            </p>
            <Button asChild size="lg">
              <Link href="/pricing">
                View All Plans <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 sm:py-32 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-balance font-display text-3xl font-bold tracking-tight sm:text-4xl mb-4">
            Ready to modernize your brokerage?
          </h2>
          <p className="text-pretty text-lg mb-8 max-w-2xl mx-auto opacity-90 leading-relaxed">
            Join hundreds of brokerages using BrokerFlow to manage transactions more efficiently.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" variant="secondary" asChild className="text-base">
              <Link href="/signup">Book a Demo</Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              asChild
              className="text-base border-primary-foreground/20 hover:bg-primary-foreground/10 bg-transparent"
            >
              <Link href="/pricing">View Pricing</Link>
            </Button>
          </div>
        </div>
      </section>

      <MarketingFooter />
    </div>
  )
}
