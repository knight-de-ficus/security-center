import withBasePath from "@/utils/with-base-path";
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";

export default function BusyIndicator() {
  return (
    <div className="flex flex-wrap items-center justify-start gap-4">
      <Avatar size="xs">
        <AvatarImage
          src={withBasePath("/images/user/user-01.jpg")}
          alt="user one"
        />
        <AvatarFallback>U1</AvatarFallback>
        <AvatarBadge variant="busy" />
      </Avatar>
      <Avatar size="sm">
        <AvatarImage
          src={withBasePath("/images/user/user-01.jpg")}
          alt="user one"
        />
        <AvatarFallback>U1</AvatarFallback>
        <AvatarBadge variant="busy" />
      </Avatar>
      <Avatar>
        <AvatarImage
          src={withBasePath("/images/user/user-01.jpg")}
          alt="user one"
        />
        <AvatarFallback>U1</AvatarFallback>
        <AvatarBadge variant="busy" />
      </Avatar>
      <Avatar size="lg">
        <AvatarImage
          src={withBasePath("/images/user/user-01.jpg")}
          alt="user one"
        />
        <AvatarFallback>U1</AvatarFallback>
        <AvatarBadge variant="busy" />
      </Avatar>
      <Avatar size="xl">
        <AvatarImage
          src={withBasePath("/images/user/user-01.jpg")}
          alt="user one"
        />
        <AvatarFallback>U1</AvatarFallback>
        <AvatarBadge variant="busy" />
      </Avatar>
    </div>
  );
}
