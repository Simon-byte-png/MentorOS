import Link from "next/link";
import { shouldOfferLocalDemo } from "@/lib/demo-access";
import { LoginForm } from "./login-form";

type LoginPageProps = {
  searchParams?: Promise<{
    error?: string;
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const hasAuthError = params?.error === "auth";
  const showLocalDemo = shouldOfferLocalDemo();

  return (
    <main className="min-h-screen bg-paper text-ink">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col px-6 py-7 md:px-10">
        <header className="border-b border-line pb-5">
          <div className="flex h-10 w-10 items-center justify-center border border-ink text-[15px] font-medium">
            M
          </div>
        </header>

        <section className="flex flex-1 items-center py-16">
          <div className="w-full max-w-[440px]">
            <p className="mb-5 text-[14px] text-muted">MentorOS Beta</p>
            <h1 className="font-serif text-[44px] leading-[1.08] tracking-normal md:text-[56px]">
              注册或登录 MentorOS
            </h1>
            <p className="mt-6 text-[17px] leading-8 text-muted">
              输入邮箱后，我们会发送一个登录链接。新邮箱会自动创建账号，首次进入需要邀请码。
            </p>

            {showLocalDemo ? (
              <div className="mt-8 space-y-4 border border-line bg-white/60 px-5 py-5">
                <p className="text-[14px] leading-6 text-muted">
                  本地未配置 Supabase。登录不可用，但可以直接体验静态 mock Demo，无需任何环境变量。
                </p>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <Link
                    href="/chat/demo"
                    className="inline-flex h-11 items-center justify-center border border-ink bg-ink px-4 text-[14px] text-white transition-colors hover:bg-transparent hover:text-ink"
                  >
                    Try Mock Demo (/chat/demo)
                  </Link>
                  <Link
                    href="/memo/demo"
                    className="inline-flex h-11 items-center justify-center border border-line bg-transparent px-4 text-[14px] text-ink transition-colors hover:border-ink"
                  >
                    Memory Demo (/memo/demo)
                  </Link>
                </div>
              </div>
            ) : null}

            {hasAuthError ? (
              <p className="mt-8 border-t border-line pt-5 text-[14px] leading-6 text-muted">
                登录验证失败或已经失效，请重新选择一种登录方式。
              </p>
            ) : null}

            {showLocalDemo ? (
              <p className="mt-8 text-[13px] leading-6 text-muted">
                配置 `NEXT_PUBLIC_SUPABASE_URL` 与 `NEXT_PUBLIC_SUPABASE_ANON_KEY` 后即可使用下方登录。
              </p>
            ) : null}

            <LoginForm disabled={showLocalDemo} />
          </div>
        </section>
      </div>
    </main>
  );
}
